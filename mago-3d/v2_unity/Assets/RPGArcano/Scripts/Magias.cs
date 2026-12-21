using System;
using System.Collections.Generic;
using UnityEngine;

namespace RPGArcano
{
    /// <summary>Dados de uma magia (mesmos números das versões web/Godot).</summary>
    public class Magia
    {
        public string id, nome, sprite;
        public int custo, dano;
        public float cd, vel, atraso, pose, dur;
        public Color cor, c2;
    }

    /// <summary>As 4 magias e seus efeitos em três etapas: conjuração, trajeto e impacto.</summary>
    public class Magias : MonoBehaviour
    {
        static Color H(string hex) { ColorUtility.TryParseHtmlString("#" + hex, out var c); return c; }

        public static readonly Magia[] DADOS =
        {
            new Magia { id = "orb", nome = "Orbe Arcano", custo = 8, cd = 0.35f, dano = 12, cor = H("6fd3ff"), c2 = H("d6f6ff"), vel = 24, atraso = 0.16f, pose = 0.42f, sprite = "arcano" },
            new Magia { id = "fire", nome = "Bola de Fogo", custo = 18, cd = 1.1f, dano = 30, cor = H("ff7a1e"), c2 = H("ffd25a"), vel = 17, atraso = 0.24f, pose = 0.55f, sprite = "fogo" },
            new Magia { id = "ice", nome = "Lança de Gelo", custo = 14, cd = 0.75f, dano = 20, cor = H("8fe9ff"), c2 = Color.white, vel = 30, atraso = 0.2f, pose = 0.5f, sprite = "gelo" },
            new Magia { id = "shield", nome = "Escudo Arcano", custo = 25, cd = 7, dur = 5, cor = H("b48cff"), c2 = H("e8dcff"), atraso = 0.25f, pose = 0.7f, sprite = "escudo" },
        };

        public event Action<Boneco, int, bool, Magia> Acertou;
        public event Action<int, Vector3> DanoProprio;

        public Mundo mundo;
        public Jogador jogador;
        public CameraJogo cameraJogo;
        public Efeitos fx;
        public readonly List<Boneco> bonecos = new List<Boneco>();

        class Projetil
        {
            public GameObject go;
            public int i;
            public Vector3 vel;
            public float vida = 1.9f, t;
            public Boneco alvo;
            public Material spr;
            public Transform nucleo;
            public ParticleSystem rastro, fumaca;
        }

        readonly List<Projetil> _proj = new List<Projetil>();
        readonly List<(float t, Action f)> _pendentes = new List<(float, Action)>();
        float _escudoT, _escudoDur, _t, _giroEscudo, _giroAnel;
        GameObject _escudo, _anelEscudo;
        Material _matEscudo, _matAnel, _matGelo;
        Color _corAnel;

        public void Iniciar()
        {
            _matGelo = Materiais.NovoToon(new Color(0.81f, 0.96f, 1f), null);
            _matGelo.SetColor("_Emissao", H("3fc4ff") * 0.9f);
            _matGelo.SetFloat("_ForcaRim", 0.8f);
            _matGelo.SetFloat("_SombraMinima", 0.5f);
            _matEscudo = new Material(Materiais.Escudo);
            _escudo = fx.Malha("escudo", Efeitos.Esfera, _matEscudo, transform);
            _escudo.SetActive(false);
            _anelEscudo = fx.PlanoTextura(fx.texCirculo, DADOS[3].cor, 3.4f, true, out _matAnel);
            _anelEscudo.transform.SetParent(transform, true);
            _corAnel = _matAnel.GetColor("_Cor");
            _matAnel.name = "anel_escudo";
            _anelEscudo.SetActive(false);
        }

        // ------------------------------------------------------------------ lançar
        /// <summary>Tenta lançar a magia i. Devolve a magia se lançou (para o HUD), ou null.</summary>
        public Magia Lancar(int i)
        {
            var s = DADOS[i];
            var j = jogador;
            if (j.morto > 0 || j.recargas[i] > 0 || j.mp < s.custo || j.trava > 0) return null;
            j.mp -= s.custo;
            j.recargas[i] = s.cd;
            j.trava = s.pose * 0.55f;
            if (i == 3)
            {
                j.IniciarConjuracao("shield", s.pose);
                Conjurar(3);
                _pendentes.Add((s.atraso, () => IniciarEscudo(s.dur)));
                return s;
            }
            // mira automática: boneco mais alinhado com a câmera a até 40 m
            var fwd = new Vector3(Mathf.Sin(cameraJogo.yaw), 0, Mathf.Cos(cameraJogo.yaw));
            Boneco melhor = null;
            float bs = -1;
            foreach (var b in bonecos)
            {
                var v = b.transform.position - j.transform.position;
                v.y = 0;
                float d = v.magnitude;
                if (d > 40 || d < 0.01f) continue;
                float dot = Vector3.Dot(v.normalized, fwd);
                if (dot > 0.8f && dot - d * 0.004f > bs) { bs = dot - d * 0.004f; melhor = b; }
            }
            j.yaw = melhor != null
                ? Mathf.Atan2(melhor.transform.position.x - j.transform.position.x, melhor.transform.position.z - j.transform.position.z)
                : Mathf.Atan2(fwd.x, fwd.z);
            j.modelo.localRotation = Quaternion.Euler(0, j.yaw * Mathf.Rad2Deg, 0);
            j.IniciarConjuracao(s.id, s.pose);
            Conjurar(i);
            _pendentes.Add((s.atraso, () =>
            {
                var o = j.Origem(s.id);
                Vector3 dir = melhor != null
                    ? (melhor.transform.position + new Vector3(0, 1.45f, 0) - o).normalized
                    : new Vector3(Mathf.Sin(j.yaw), 0.02f, Mathf.Cos(j.yaw)).normalized;
                Disparar(i, o, dir, melhor);
            }));
            return s;
        }

        void Conjurar(int i)
        {
            var s = DADOS[i];
            var j = jogador;
            var pes = j.transform.position;
            string tipo = s.id;
            fx.Sprite(s.sprite, j.Origem(tipo), new[] { 0.75f, 0.9f, 0.8f, 1.1f }[i], s.atraso + 0.18f, new[] { 4f, 0f, 2f, -2f }[i], 0.8f, 0.75f, 1, () => j.Origem(tipo));
            switch (i)
            {
                case 0: fx.Circulo(pes, s.cor, 2.2f, 0.55f); break;
                case 1:
                    fx.Circulo(pes, s.cor, 2.4f, 0.7f, -2);
                    fx.Explosao(j.Origem("fire"), 22, new[] { s.cor, s.c2 }, 1.8f, 0.22f, 0.4f, 1, 2);
                    break;
                case 2:
                    fx.Circulo(pes, s.cor, 2.3f, 0.6f, 2.5f);
                    fx.Explosao(j.Origem("ice"), 12, new[] { Color.white, s.cor }, 1.2f, 0.14f, 0.6f, 0, 1);
                    break;
                case 3:
                    fx.Circulo(pes, s.cor, 3.6f, 1.1f, 1);
                    var p = fx.Explosao(pes + Vector3.up * 0.1f, 50, new[] { s.cor, s.c2 }, 3.5f, 0.22f, 0.9f, 0, 1);
                    // anel de faíscas subindo em volta do mago
                    var forma = p.shape;
                    forma.shapeType = ParticleSystemShapeType.Circle;
                    forma.radius = 1.3f;
                    forma.radiusThickness = 0.08f;
                    forma.rotation = new Vector3(-90, 0, 0);
                    forma.arc = 360;
                    var vel = p.velocityOverLifetime;
                    vel.enabled = true;
                    vel.space = ParticleSystemSimulationSpace.World;
                    vel.y = new ParticleSystem.MinMaxCurve(2.5f, 4f);
                    vel.x = new ParticleSystem.MinMaxCurve(0, 0);
                    vel.z = new ParticleSystem.MinMaxCurve(0, 0);
                    var main = p.main;
                    main.startSpeed = new ParticleSystem.MinMaxCurve(0.1f, 0.4f);
                    break;
            }
        }

        void Disparar(int i, Vector3 origem, Vector3 dir, Boneco alvo)
        {
            var s = DADOS[i];
            var go = new GameObject("projetil_" + s.id);
            go.transform.SetParent(transform, false);
            go.transform.position = origem;
            Transform nucleo;
            if (i == 2)
            {
                // lança de gelo: espinho deitado com a ponta para a frente (+Z local)
                var n = fx.Malha("nucleo", Efeitos.Espinho, _matGelo, go.transform);
                n.transform.localRotation = Quaternion.Euler(90, 0, 0);
                n.transform.localPosition = new Vector3(0, 0, -0.45f);
                n.transform.localScale = new Vector3(0.44f, 0.47f, 0.44f);
                nucleo = n.transform;
            }
            else
            {
                // núcleo brilhante: toon sem sombra com emissão forte (o bloom faz o halo)
                var nm = Materiais.NovoToon(s.c2);
                nm.SetColor("_Emissao", s.c2 * (i == 1 ? 2.2f : 2.6f));
                nm.SetFloat("_SombraMinima", 1);
                nm.name = "temporario";
                var n = fx.Malha("nucleo", Efeitos.Esfera, nm, go.transform);
                n.transform.localScale = Vector3.one * (i == 1 ? 0.56f : 0.36f);
                nucleo = n.transform;
            }
            var sm = new Material(Materiais.Sprite) { name = "temporario" };
            sm.SetTexture("_Textura", fx.tex[s.sprite]);
            var spr = fx.Malha("sprite", Efeitos.Quad, sm, go.transform);
            spr.transform.localScale = Vector3.one * new[] { 0.95f, 1.25f, 0.9f }[i];
            var luzGo = new GameObject("luz");
            luzGo.transform.SetParent(go.transform, false);
            var luz = luzGo.AddComponent<Light>();
            luz.type = LightType.Point;
            luz.color = s.cor;
            luz.intensity = i == 1 ? 2.2f : 1.5f;
            luz.range = 7;
            luz.shadows = LightShadows.None;
            ParticleSystem rastro = null, fumaca = null;
            switch (i)
            {
                case 0: rastro = fx.Rastro(go.transform, new[] { s.cor, s.c2 }, 0.18f, 0.45f, 50, 0.3f); break;
                case 1: rastro = fx.Rastro(go.transform, new[] { H("ff5a10"), H("ffb030") }, 0.45f, 0.4f, 70, 1.2f, 1.5f); break;
                case 2: rastro = fx.Rastro(go.transform, new[] { Color.white, H("bff4ff") }, 0.14f, 0.55f, 45, 0.8f, -0.6f); break;
            }
            if (i == 1)
            {
                fumaca = fx.Particulas("fumaca", 18, new[] { H("8a7a6c") }, 0.45f, 0.8f, false, go.transform);
                var fm = fumaca.main;
                fm.startSpeed = new ParticleSystem.MinMaxCurve(0, 0.5f);
                fm.gravityModifier = -0.6f / 9.81f;
                fumaca.Play();
            }
            _proj.Add(new Projetil { go = go, i = i, vel = dir * s.vel, alvo = alvo, spr = sm, nucleo = nucleo, rastro = rastro, fumaca = fumaca });
            fx.Explosao(origem, i == 1 ? 26 : 18, new[] { s.cor, s.c2 }, 2.5f, 0.25f, 0.35f, 0, 3);
        }

        // ------------------------------------------------------------------ escudo
        void IniciarEscudo(float dur)
        {
            _escudoT = dur;
            _escudoDur = dur;
            _escudo.SetActive(true);
            fx.Sprite("escudo", jogador.transform.position + Vector3.up * 1.05f, 3.2f, 0.55f, -2, 0.7f, 0.25f);
        }

        public bool EscudoAtivo => _escudoT > 0;

        /// <summary>O escudo segura um golpe: pulso visual.</summary>
        public void Absorver()
        {
            _escudoT = Mathf.Max(_escudoT, 0.4f);
            var c = jogador.transform.position + Vector3.up * 1.05f;
            fx.Sprite("escudo", c, 2.9f, 0.35f, 0, 0.3f, 0.2f, 0.8f);
            fx.Explosao(c, 24, new[] { DADOS[3].cor, Color.white }, 3, 0.22f, 0.4f);
        }

        // ------------------------------------------------------------------ atualização
        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            _t += dt;
            for (int k = _pendentes.Count - 1; k >= 0; k--)
            {
                var p = _pendentes[k];
                p.t -= dt;
                if (p.t <= 0) { _pendentes.RemoveAt(k); p.f(); }
                else _pendentes[k] = p;
            }
            Projeteis(dt);
            AtualizarEscudo(dt);
        }

        void Projeteis(float dt)
        {
            for (int k = _proj.Count - 1; k >= 0; k--)
            {
                var p = _proj[k];
                var s = DADOS[p.i];
                var tr = p.go.transform;
                p.t += dt;
                p.vida -= dt;
                if (p.i == 0 && p.alvo != null)
                {
                    var quer = (p.alvo.transform.position + new Vector3(0, 1.45f, 0) - tr.position).normalized * s.vel;
                    p.vel = Vector3.Lerp(p.vel, quer, 1 - Mathf.Exp(-4 * dt));
                }
                tr.position += p.vel * dt;
                if (p.vel.sqrMagnitude > 0.0001f) tr.rotation = Quaternion.LookRotation(p.vel);
                switch (p.i)
                {
                    case 0:
                        p.spr.SetFloat("_Giro", p.t * 9);
                        p.nucleo.localScale = Vector3.one * 0.36f * (1 + Mathf.Sin(_t * 30) * 0.12f);
                        break;
                    case 1:
                        p.nucleo.localScale = Vector3.one * 0.56f * (1 + Mathf.Sin(_t * 40) * 0.15f);
                        break;
                    case 2:
                        p.nucleo.Rotate(0, dt * 14 * Mathf.Rad2Deg, 0, Space.Self);
                        break;
                }
                var pos = tr.position;
                bool fim = p.vida <= 0 || pos.y < mundo.Altura(pos.x, pos.z) + 0.05f;
                Boneco atingido = null;
                foreach (var b in bonecos)
                {
                    var bp = b.transform.position;
                    if (new Vector2(pos.x - bp.x, pos.z - bp.z).magnitude < 0.7f && pos.y > bp.y + 0.3f && pos.y < bp.y + 2.6f)
                    {
                        atingido = b;
                        fim = true;
                        break;
                    }
                }
                if (!fim && pos.y < jogador.transform.position.y + 7)
                    foreach (var c in mundo.colisores)
                        if (c.z > 1.2f && new Vector2(pos.x - c.x, pos.z - c.y).magnitude < c.z - 0.2f) { fim = true; break; }
                if (fim)
                {
                    Impacto(p, pos, atingido);
                    fx.Soltar(p.rastro);
                    fx.Soltar(p.fumaca);
                    foreach (var r in p.go.GetComponentsInChildren<Renderer>())
                        if (r.sharedMaterial != null && r.sharedMaterial.name == "temporario") Destroy(r.sharedMaterial);
                    Destroy(p.go);
                    _proj.RemoveAt(k);
                }
            }
        }

        void Impacto(Projetil p, Vector3 pos, Boneco atingido)
        {
            int i = p.i;
            var s = DADOS[i];
            float gy = mundo.Altura(pos.x, pos.z);
            var chao = new Vector3(pos.x, gy, pos.z);
            fx.Sprite(s.sprite, i == 2 ? new Vector3(pos.x, gy + 1, pos.z) : pos, new[] { 1.7f, 3.4f, 2.6f }[i], new[] { 0.45f, 0.55f, 0.6f }[i],
                new[] { 5f, 0f, 1f }[i], 0.75f, 0.18f, new[] { 0.75f, 1f, 1f }[i]);
            switch (i)
            {
                case 0:
                    fx.Clarao(pos, s.cor, 6);
                    fx.Choque(pos, s.cor, 1.4f, 0.35f, false);
                    fx.Choque(new Vector3(pos.x, gy + 0.08f, pos.z), s.cor, 2.2f, 0.5f);
                    fx.Explosao(pos, 45, new[] { s.cor, s.c2, Color.white }, 5, 0.32f, 0.6f);
                    fx.Circulo(chao, s.cor, 1.6f, 0.6f, 3);
                    break;
                case 1:
                    fx.Clarao(pos, H("ff8a30"), 14, 0.5f);
                    foreach (var (corBola, tam, vida) in new[] { (H("ffe08a"), 1.6f, 0.28f), (H("ff7a1e"), 2.6f, 0.45f) })
                    {
                        var m = Materiais.NovoEfeito(null, corBola * 1.6f, true);
                        m.name = "temporario";
                        var bola = fx.Malha("bola", Efeitos.Esfera, m);
                        bola.transform.position = pos;
                        fx.Registrar(bola, vida, (k, dt) =>
                        {
                            bola.transform.localScale = Vector3.one * (0.2f + tam * Mathf.Pow(k, 0.4f)) * 2;
                            var c = corBola * 1.6f;
                            c.a = 1 - k;
                            m.SetColor("_Cor", c);
                        });
                    }
                    fx.Explosao(pos, 60, new[] { H("ff7a1e"), H("ffd25a"), H("ff4a10") }, 8, 0.4f, 0.9f, -9, 1.5f, 2);
                    fx.Explosao(pos, 14, new[] { H("7d6d60"), H("a08a74") }, 1.6f, 1f, 1.4f, 1.4f, 1, 0, false);
                    var q = fx.PlanoTextura(fx.texQueimado, Color.white, 2.6f, false, out var qm);
                    q.transform.position = new Vector3(pos.x, gy + 0.05f, pos.z);
                    q.transform.rotation = Quaternion.Euler(0, UnityEngine.Random.value * 360, 0);
                    fx.Registrar(q, 6, (k, dt) => qm.SetColor("_Cor", new Color(1, 1, 1, k < 0.7f ? 1 : 1 - (k - 0.7f) / 0.3f)));
                    fx.Choque(new Vector3(pos.x, gy + 0.1f, pos.z), H("ff7a1e"), 3.2f, 0.4f);
                    cameraJogo.tremor = Mathf.Max(cameraJogo.tremor, 0.35f);
                    var jp = jogador.transform.position;
                    float dj = new Vector2(jp.x - pos.x, jp.z - pos.z).magnitude;
                    if (dj < 2.4f && Mathf.Abs(jp.y - pos.y) < 3) DanoProprio?.Invoke((int)(14 * (1 - dj / 2.4f)) + 4, pos);
                    break;
                case 2:
                    fx.Clarao(pos, s.cor, 8, 0.45f);
                    fx.Choque(new Vector3(pos.x, gy + 0.08f, pos.z), s.cor, 2.6f, 0.5f);
                    fx.Explosao(pos, 36, new[] { Color.white, H("bff4ff"), s.cor }, 4, 0.2f, 0.9f, -1, 2);
                    var grupo = new GameObject("cristais_gelo");
                    grupo.transform.SetParent(transform, false);
                    grupo.transform.position = chao;
                    var pivos = new List<(Transform, float)>();
                    for (int jj = 0; jj < 9; jj++)
                    {
                        float a = jj / 8f * Mathf.PI * 2 + UnityEngine.Random.value * 0.4f;
                        float incl = jj == 8 ? 0 : 0.35f + UnityEngine.Random.value * 0.45f;
                        var pivo = new GameObject("pivo").transform;
                        pivo.SetParent(grupo.transform, false);
                        pivo.localPosition = jj == 8 ? Vector3.zero : new Vector3(Mathf.Cos(a) * 0.25f, 0, Mathf.Sin(a) * 0.25f);
                        // inclina para fora, na direção do ângulo a
                        var fora = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a));
                        pivo.localRotation = Quaternion.AngleAxis(incl * Mathf.Rad2Deg, Vector3.Cross(Vector3.up, fora)) * Quaternion.Euler(0, a * Mathf.Rad2Deg, 0);
                        fx.Malha("espinho", Efeitos.Espinho, _matGelo, pivo);
                        pivos.Add((pivo, jj == 8 ? 1.1f : 0.6f + UnityEngine.Random.value * 0.6f));
                    }
                    fx.Registrar(grupo, 1.7f, (k, dt) =>
                    {
                        float cresce = k < 0.08f ? k / 0.08f : k > 0.75f ? 1 - (k - 0.75f) / 0.25f : 1;
                        foreach (var (pv, e) in pivos) pv.localScale = Vector3.one * Mathf.Max(0.001f, e * cresce);
                    });
                    fx.Circulo(chao, s.cor, 2.4f, 1.2f, 0.5f, 0.1f);
                    fx.Explosao(new Vector3(pos.x, gy + 0.3f, pos.z), 12, new[] { H("dff6ff") }, 1.2f, 1, 1.2f, 0, 1.5f, 0, false);
                    break;
            }
            if (atingido != null)
            {
                int dano = Mathf.RoundToInt(s.dano * UnityEngine.Random.Range(0.85f, 1.15f));
                bool crit = UnityEngine.Random.value < 0.15f;
                Acertou?.Invoke(atingido, crit ? dano * 2 : dano, crit, s);
                atingido.Acertar(p.vel, i == 1 ? 5 : 3);
            }
        }

        void AtualizarEscudo(float dt)
        {
            if (_escudoT <= 0) return;
            _escudoT -= dt;
            float liga = Mathf.Min(1, (_escudoDur - _escudoT) * 5);
            float desliga = Mathf.Min(1, _escudoT * 2.5f);
            var jp = jogador.transform.position;
            _matEscudo.SetFloat("_Opacidade", liga * desliga);
            _giroEscudo += dt * 0.6f * Mathf.Rad2Deg;
            _escudo.transform.position = jp + Vector3.up * 1.05f;
            _escudo.transform.rotation = Quaternion.Euler(0, _giroEscudo, 0);
            _escudo.transform.localScale = Vector3.one * 2.6f * (0.6f + 0.4f * liga + (1 - desliga) * 0.3f);
            _anelEscudo.SetActive(true);
            _giroAnel -= dt * 1.2f * Mathf.Rad2Deg;
            _anelEscudo.transform.position = new Vector3(jp.x, mundo.Altura(jp.x, jp.z) + 0.07f, jp.z);
            _anelEscudo.transform.rotation = Quaternion.Euler(0, _giroAnel, 0);
            var c = _corAnel;
            c.a = liga * desliga * 0.9f;
            _matAnel.SetColor("_Cor", c);
            if (_escudoT <= 0)
            {
                _escudo.SetActive(false);
                _anelEscudo.SetActive(false);
                fx.Sprite("escudo", jp + Vector3.up * 1.05f, 3.6f, 0.6f, 2, 0.6f, 0.15f);
                fx.Explosao(jp + Vector3.up, 60, new[] { DADOS[3].cor, DADOS[3].c2 }, 5, 0.3f, 0.7f);
            }
        }

        /// <summary>Efeitos de subir de nível e de renascer.</summary>
        public void EfeitoNivel(Vector3 pos)
        {
            fx.Sprite("arcano", pos + Vector3.up, 3.4f, 0.9f, 3, 0.8f, 0.2f);
            fx.Circulo(pos, H("ffd36a"), 3.4f, 1.2f, 2);
            fx.Explosao(pos + Vector3.up * 0.1f, 70, new[] { H("ffd36a"), H("fff6d0") }, 5, 0.22f, 1, 0, 1.2f);
        }

        public void EfeitoRenascer(Vector3 pos)
        {
            fx.Circulo(pos, H("8fe9ff"), 3, 1.2f);
            fx.Explosao(pos + Vector3.up * 0.1f, 50, new[] { H("8fe9ff"), Color.white }, 4, 0.2f, 0.9f, 0, 1);
        }
    }
}
