using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace RPGArcano
{
    /// <summary>Aprendiz Arcano: movimento relativo à câmera, corrida, pulo, colisão (CharacterController),
    /// animação procedural das partes do modelo (mesmas poses das versões web/Godot), vida, mana, nível e derrota.</summary>
    public class Jogador : MonoBehaviour
    {
        public event Action Derrotado;
        public event Action<int> NivelSubiu;

        const float ANDAR = 4.4f, CORRER = 8.5f, PULO = 7f, GRAVIDADE = 20f;

        public Mundo mundo;
        public float yaw;            // rumo do mago (rad, Unity: 0 = +Z, cresce para +X)
        public float hp = 100, mp = 100;
        public int nivel = 1, xp;
        public readonly float[] recargas = new float[4];
        public float trava;          // durante a pose de magia anda mais devagar e não gira
        public float morto;
        public float cdDano;
        public float calmo;
        public bool correndo;
        public Vector2 entrada;      // x = lado, y = frente
        public float yawCamera;
        public Vector3 velocidade;

        CharacterController _cc;
        public Transform modelo;
        readonly Dictionary<string, Transform> _p = new Dictionary<string, Transform>();
        bool _noAr, _noChao;

        // ---- animação (ângulos no sistema do glTF/Three.js, convertidos ao aplicar)
        float _fase, _achatar, _piscarT = 2.5f, _piscando, _tDano, _queda, _cair;
        string _conjTipo = "";
        float _conjT, _conjDur;
        readonly Dictionary<string, Vector3> _rot = new Dictionary<string, Vector3>();
        List<Material> _mats;
        Material _matRosto, _matOrbe;
        Texture2D _rostoAberto, _rostoPiscando;
        Color _emOrbe;
        Light _luzOrbe;

        static readonly string[] Partes = { "Corpo", "PernaE", "PernaD", "BracoE", "BracoD", "Cajado", "Cabeca", "Cabelo", "Chapeu", "Aura", "Anel", "Moldura", "Orbe", "Capa" };

        public void Iniciar(Mundo m)
        {
            mundo = m;
            _cc = gameObject.AddComponent<CharacterController>();
            _cc.radius = 0.42f;
            _cc.height = 1.5f;
            _cc.center = new Vector3(0, 0.75f, 0);
            _cc.slopeLimit = 52;
            _cc.stepOffset = 0.35f;
            _cc.skinWidth = 0.04f;

            var mod = Glb.Carregar(File.ReadAllBytes(Path.Combine(Materiais.Pasta, "mundo", "mago.glb")), "Mago", (g, cv) => Materiais.DeGlb(g, cv, true));
            modelo = mod.raiz.transform;
            modelo.SetParent(transform, false);
            foreach (var nome in Partes)
            {
                var t = Procurar(modelo, nome);
                if (t == null) { Debug.LogWarning("Parte do mago não encontrada: " + nome); t = new GameObject(nome).transform; t.SetParent(modelo, false); }
                _p[nome] = t;
                _rot[nome] = Vector3.zero;
            }
            _mats = Materiais.Toons(mod.raiz, false);
            foreach (var kv in mod.materiaisDoRenderer)
            {
                var ms = kv.Key.sharedMaterials;
                for (int k = 0; k < kv.Value.Length; k++)
                {
                    if (kv.Value[k] < 0) continue;
                    string n = mod.materiais[kv.Value[k]].nome;
                    if (n == "mago_face") _matRosto = ms[k];
                    if (n == "mago_orb") _matOrbe = ms[k];
                }
            }
            if (_matRosto != null)
            {
                _rostoAberto = _matRosto.GetTexture("_Textura") as Texture2D;
                _matRosto.SetFloat("_ForcaRim", 0.18f);
            }
            _rostoPiscando = Materiais.Textura("texturas/rosto_piscando.png");
            if (_matOrbe != null) _emOrbe = _matOrbe.GetColor("_Emissao");
            var lo = new GameObject("LuzOrbe");
            lo.transform.SetParent(_p["Orbe"], false);
            _luzOrbe = lo.AddComponent<Light>();
            _luzOrbe.type = LightType.Point;
            _luzOrbe.color = new Color(0.4f, 0.8f, 1f);
            _luzOrbe.intensity = 1.2f;
            _luzOrbe.range = 6;
            _luzOrbe.shadows = LightShadows.None;
        }

        static Transform Procurar(Transform t, string nome)
        {
            if (t.name == nome) return t;
            foreach (Transform f in t)
            {
                var r = Procurar(f, nome);
                if (r != null) return r;
            }
            return null;
        }

        public void Posicionar(Vector3 pos, float angulo)
        {
            Teleportar(new Vector3(pos.x, mundo.Altura(pos.x, pos.z) + 0.05f, pos.z));
            yaw = angulo;
            modelo.localRotation = Quaternion.Euler(0, yaw * Mathf.Rad2Deg, 0);
            velocidade = Vector3.zero;
        }

        void Teleportar(Vector3 p)
        {
            _cc.enabled = false;
            transform.position = p;
            _cc.enabled = true;
        }

        /// <summary>Ponto de saída das magias: mão esquerda (aura) para fogo, orbe do cajado para as outras.</summary>
        public Vector3 Origem(string tipo) => (tipo == "fire" ? _p["Aura"] : _p["Orbe"]).position;

        public void IniciarConjuracao(string tipo, float dur)
        {
            _conjTipo = tipo;
            _conjT = 0;
            _conjDur = dur;
        }

        public int XpNecessario() => 60 + nivel * 40;

        public void GanharXp(int n)
        {
            xp += n;
            while (xp >= XpNecessario())
            {
                xp -= XpNecessario();
                nivel++;
                hp = 100;
                mp = 100;
                NivelSubiu?.Invoke(nivel);
            }
        }

        /// <summary>Dano no jogador (ponto de integração para inimigos). Devolve false se o escudo absorveu.</summary>
        public bool ReceberDano(int n, Vector3 de, bool escudoAtivo)
        {
            if (morto > 0 || cdDano > 0) return true;
            calmo = 0;
            if (escudoAtivo) return false;
            hp = Mathf.Max(0, hp - n);
            cdDano = 0.5f;
            _tDano = 0.45f;
            _conjTipo = "";
            var dir = transform.position - de;
            dir.y = 0;
            if (dir.sqrMagnitude > 0.0001f) velocidade += dir.normalized * 6;
            velocidade.y = Mathf.Max(velocidade.y, 3.5f);
            if (hp <= 0)
            {
                morto = 0.001f;
                _queda = 1;
                Derrotado?.Invoke();
            }
            return true;
        }

        public void Renascer(Vector3 pos, float angulo)
        {
            hp = 100;
            mp = 100;
            morto = 0;
            _queda = 0;
            Posicionar(pos, angulo);
        }

        public bool Pular()
        {
            if (_noChao && morto <= 0)
            {
                velocidade.y = PULO;
                _noChao = false;
                return true;
            }
            return false;
        }

        public bool NoChao => _noChao;

        static float D(float atual, float alvo, float taxa, float dt) => Mathf.Lerp(atual, alvo, 1 - Mathf.Exp(-taxa * dt));

        void Update()
        {
            if (mundo == null) return;
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            Mover(dt);
            mp = Mathf.Min(100, mp + dt * 7);
            cdDano -= dt;
            calmo += dt;
            trava -= dt;
            if (calmo > 4 && morto <= 0) hp = Mathf.Min(100, hp + dt * 4);
            for (int i = 0; i < 4; i++) recargas[i] = Mathf.Max(0, recargas[i] - dt);
            if (morto > 0) morto += dt;
            Animar(dt, Time.time);
        }

        void Mover(float dt)
        {
            var fwd = new Vector3(Mathf.Sin(yawCamera), 0, Mathf.Cos(yawCamera));
            var dir_d = new Vector3(Mathf.Cos(yawCamera), 0, -Mathf.Sin(yawCamera));
            var dir = fwd * entrada.y + dir_d * entrada.x;
            float mag = Mathf.Min(1, dir.magnitude);
            if (mag > 0.05f) dir.Normalize();
            if (morto > 0) mag = 0;
            float vel = (correndo ? CORRER : ANDAR) * mag * (trava > 0 ? 0.35f : 1);
            float k = 1 - Mathf.Exp(-(_noChao ? 12f : 3f) * dt);
            velocidade.x = Mathf.Lerp(velocidade.x, dir.x * vel, k);
            velocidade.z = Mathf.Lerp(velocidade.z, dir.z * vel, k);
            if (mag > 0.05f && trava <= 0 && morto <= 0) yaw = Mathf.Atan2(dir.x, dir.z);
            float atual = modelo.localEulerAngles.y;
            modelo.localRotation = Quaternion.Euler(0, Mathf.LerpAngle(atual, yaw * Mathf.Rad2Deg, 1 - Mathf.Exp(-14 * dt)), 0);

            float vyAntes = velocidade.y;
            if (!_noChao) velocidade.y -= GRAVIDADE * dt;
            else if (velocidade.y <= 0) velocidade.y = -4f; // gruda no chão ao descer rampas
            var flags = _cc.Move(velocidade * dt);
            bool chao = (flags & CollisionFlags.Below) != 0 || _cc.isGrounded;
            if (chao && velocidade.y < 0) velocidade.y = -4f;
            if ((flags & CollisionFlags.Above) != 0 && velocidade.y > 0) velocidade.y = 0;

            var p = transform.position;
            float r = new Vector2(p.x, p.z).magnitude;
            if (r > mundo.limiteRaio) { p.x *= mundo.limiteRaio / r; p.z *= mundo.limiteRaio / r; Teleportar(p); }
            float solo = mundo.Altura(p.x, p.z);
            if (p.y < solo - 0.5f) { p.y = solo + 0.05f; Teleportar(p); velocidade.y = 0; }
            if (chao && _noAr && vyAntes < -4) _achatar = Mathf.Clamp01(-vyAntes / 12f);
            _noChao = chao;
            _noAr = !chao;
        }

        /// <summary>Aplica ângulos do sistema glTF (x, y, z em rad, ordem YXZ) a uma parte, convertendo para o Unity.</summary>
        void Rot(string parte, Vector3 a)
        {
            _rot[parte] = a;
            _p[parte].localRotation = Quaternion.AngleAxis(-a.y * Mathf.Rad2Deg, Vector3.up)
                                    * Quaternion.AngleAxis(a.x * Mathf.Rad2Deg, Vector3.right)
                                    * Quaternion.AngleAxis(-a.z * Mathf.Rad2Deg, Vector3.forward);
        }

        void Animar(float dt, float t)
        {
            float speed = new Vector2(velocidade.x, velocidade.z).magnitude;
            float a = Mathf.Clamp01(speed / 4.5f);
            bool ar = !_noChao;
            _fase += dt * (speed > 0.2f ? 4.2f + speed * 1.05f : 0);
            float s = Mathf.Sin(_fase), c = Mathf.Cos(_fase);
            float cst = 0;
            string tipo = "";
            if (_conjTipo != "")
            {
                _conjT += dt;
                float kk = _conjT / _conjDur;
                if (kk >= 1) _conjTipo = "";
                else { cst = Mathf.Sin(kk * Mathf.PI); tipo = _conjTipo; }
            }
            float l0 = s * 0.75f * a, l1 = -s * 0.75f * a;
            float aL = -s * 0.5f * a, aR = s * 0.22f * a - 0.1f * a;
            float zL = 0.22f, zR = -0.22f;
            float torcao = 0, incl = a * (correndo ? 0.22f : 0.1f), cajadoX = 0;
            if (ar) { l0 = -0.6f; l1 = 0.35f; aL = -0.4f; zL = 0.7f; }
            switch (tipo)
            {
                case "orb": aR = Mathf.Lerp(aR, -1.55f, cst); cajadoX = 0.35f * cst; break;
                case "ice": aR = Mathf.Lerp(aR, -1.25f, cst); cajadoX = 1.05f * cst; incl += 0.12f * cst; break;
                case "fire": aL = Mathf.Lerp(aL, -1.6f, cst); aR = Mathf.Lerp(aR, 0.35f, cst); torcao = -0.35f * cst; zL = Mathf.Lerp(zL, 0.05f, cst); break;
                case "shield": aR = Mathf.Lerp(aR, -2.75f, cst); zL = Mathf.Lerp(zL, 1.2f, cst); aL = Mathf.Lerp(aL, -0.3f, cst); break;
            }
            _tDano = Mathf.Max(0, _tDano - dt);
            float hk = Mathf.Sin(Mathf.Clamp01(_tDano / 0.45f) * Mathf.PI);
            incl -= 0.42f * hk; aL -= 0.6f * hk; aR -= 0.3f * hk; zL += 0.5f * hk; torcao += 0.25f * hk;
            _cair = D(_cair, _queda, _queda > 0 ? 4.5f : 2.5f, dt);
            if (_cair > 0.001f)
            {
                incl = Mathf.Lerp(incl, -1.42f, _cair);
                aL = Mathf.Lerp(aL, -2.6f, _cair);
                aR = Mathf.Lerp(aR, -2.5f, _cair);
                zL = Mathf.Lerp(zL, 0.9f, _cair);
                zR = Mathf.Lerp(zR, -0.9f, _cair);
                l0 = Mathf.Lerp(l0, 0.35f, _cair);
                l1 = Mathf.Lerp(l1, -0.15f, _cair);
            }
            Vector3 pe = _rot["PernaE"], pd = _rot["PernaD"], be = _rot["BracoE"], bd = _rot["BracoD"], co = _rot["Corpo"];
            Rot("PernaE", new Vector3(D(pe.x, l0, 18, dt), 0, 0));
            Rot("PernaD", new Vector3(D(pd.x, l1, 18, dt), 0, 0));
            be = new Vector3(D(be.x, aL, 16, dt), 0, D(be.z, zL, 10, dt));
            bd = new Vector3(D(bd.x, aR, 20, dt), 0, D(bd.z, zR - (tipo != "" ? 0.1f * cst : 0), 10, dt));
            Rot("BracoE", be);
            Rot("BracoD", bd);
            Rot("Cajado", new Vector3(-bd.x * 0.88f + cajadoX, 0, -bd.z * 0.9f));
            _achatar = Mathf.Max(0, _achatar - dt * 5);
            float sq = Mathf.Sin(_achatar * Mathf.PI) * 0.12f;
            var corpo = _p["Corpo"];
            corpo.localScale = new Vector3(1 + sq * 0.5f, 1 - sq, 1 + sq * 0.5f);
            var lp = corpo.localPosition;
            lp.y = (Mathf.Abs(c) * 0.07f * a + Mathf.Sin(t * 2.2f) * 0.008f * (1 - a)) * (1 - _cair) + _cair * 0.12f;
            corpo.localPosition = lp;
            co = new Vector3(D(co.x, incl - (tipo != "" ? 0.05f * cst : 0), _queda > 0 ? 6 : 12, dt), D(co.y, torcao, 10, dt), s * 0.035f * a);
            Rot("Corpo", co);
            Rot("Cabeca", new Vector3(-co.x * 0.6f + Mathf.Sin(t * 1.3f) * 0.02f, Mathf.Sin(t * 0.7f) * 0.08f * (1 - a) - co.y * 0.5f, 0));
            Rot("Cabelo", new Vector3(Mathf.Sin(_fase * 2) * 0.03f * a, 0, 0));
            Rot("Chapeu", new Vector3(-0.13f + Mathf.Sin(_fase * 2) * 0.04f * a - a * 0.06f + (ar ? 0.1f : 0), 0, 0.07f + Mathf.Sin(t * 1.7f) * 0.02f));
            var au = _rot["Aura"];
            Rot("Aura", new Vector3(0, au.y + dt * 4, au.z + dt * 2.5f));
            Rot("Moldura", new Vector3(0, Mathf.Sin(t * 0.8f) * 0.3f, 0));
            var an = _rot["Anel"];
            Rot("Anel", new Vector3(0, an.y + dt * 2.2f, Mathf.Sin(t) * 0.4f));
            float sw = Mathf.Clamp01(speed / 8f) + (ar ? 0.5f : 0);
            Rot("Capa", new Vector3(-(0.15f + sw * 0.55f) + Mathf.Sin(t * (5 + sw * 6)) * 0.05f * (1 + sw), 0, 0));
            float pulso = 1 + Mathf.Sin(t * 4) * 0.15f + cst * 1.6f;
            _luzOrbe.intensity = 1.2f * pulso;
            if (_matOrbe != null) _matOrbe.SetColor("_Emissao", _emOrbe * pulso);
            // piscar (e olhos fechados ao cair/levar dano)
            _piscarT -= dt;
            if (_piscarT <= 0) { _piscando = 0.13f; _piscarT = UnityEngine.Random.Range(2f, 6f); }
            _piscando -= dt;
            if (_matRosto != null && _rostoPiscando != null)
            {
                bool fechado = _piscando > 0 || _cair > 0.5f || hk > 0.3f;
                _matRosto.SetTexture("_Textura", fechado ? _rostoPiscando : _rostoAberto);
            }
            var vermelho = new Color(1, 0.16f, 0.16f) * (hk * 0.35f);
            foreach (var m in _mats) m.SetColor("_Realce", vermelho);
        }
    }
}
