using System.IO;
using UnityEngine;
using UnityEngine.EventSystems;

namespace RPGArcano
{
    /// <summary>RPG Arcano — versão Unity. Monta o mundo, o mago, a câmera, as magias, os bonecos e o HUD em tempo
    /// de execução (a partir de StreamingAssets/RPGArcano) e trata entrada, estados (tela inicial / jogando), nível,
    /// dano, derrota e renascimento. Basta dar Play em qualquer cena: se não houver um Jogo, ele é criado.</summary>
    public class Jogo : MonoBehaviour
    {
        public Mundo mundo;
        public Jogador jogador;
        public CameraJogo cameraJogo;
        public Magias magias;
        public Efeitos fx;
        public Hud hud;
        public bool jogando;
        float _esperaRenascer;
        Vector3 _arrastoIni;
        float _arrastoMov = -1;
        int _qualidade;
        Vector3 _spawn;
        float _spawnYaw;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void AutoIniciar()
        {
            if (FindObjectOfType<Jogo>() != null) return;
            if (!File.Exists(Path.Combine(Materiais.Pasta, "mundo", "mundo.json")))
            {
                Debug.LogWarning("RPG Arcano: StreamingAssets/RPGArcano/mundo/mundo.json não encontrado — o jogo não foi iniciado.");
                return;
            }
            new GameObject("RPG Arcano").AddComponent<Jogo>();
        }

        void Start()
        {
            Application.targetFrameRate = 120;
            Materiais.Iniciar();
            // remove câmera/luz da cena de exemplo para não somar com as do jogo
            foreach (var c in FindObjectsOfType<Camera>()) if (c.gameObject != gameObject) c.gameObject.SetActive(false);
            foreach (var l in FindObjectsOfType<Light>()) if (l.type == LightType.Directional) l.gameObject.SetActive(false);

            mundo = new GameObject("Mundo").AddComponent<Mundo>();
            mundo.Carregar();

            var camGo = new GameObject("Camera") { tag = "MainCamera" };
            var cam = camGo.AddComponent<Camera>();
            camGo.AddComponent<AudioListener>();
            var sol = MiniJson.Floats(MiniJson.Arr(mundo.info, "sol_dir")) ?? new[] { 0.617f, 0.669f, 0.411f };
            Visual.Aplicar(cam, new Vector3(sol[0], sol[1], sol[2]));

            jogador = new GameObject("Jogador").AddComponent<Jogador>();
            jogador.Iniciar(mundo);
            var sp = MiniJson.Obj(mundo.info, "spawn");
            _spawn = Mundo.U(MiniJson.F(sp, "x"), 0, MiniJson.F(sp, "z"));
            _spawnYaw = -MiniJson.F(sp, "yaw");
            jogador.Posicionar(_spawn, _spawnYaw);
            jogador.NivelSubiu += NivelSubiu;
            jogador.Derrotado += Derrotado;

            cameraJogo = camGo.AddComponent<CameraJogo>();
            cameraJogo.mundo = mundo;
            cameraJogo.alvo = jogador;
            cameraJogo.Iniciar(cam, jogador.transform.position, jogador.yaw);

            fx = new GameObject("Efeitos").AddComponent<Efeitos>();
            fx.Iniciar(mundo);
            magias = new GameObject("Magias").AddComponent<Magias>();
            magias.mundo = mundo;
            magias.jogador = jogador;
            magias.cameraJogo = cameraJogo;
            magias.fx = fx;
            magias.Iniciar();
            foreach (var b in MiniJson.Arr(mundo.info, "bonecos"))
            {
                var bo = new GameObject("Boneco").AddComponent<Boneco>();
                bo.transform.position = Mundo.U(MiniJson.F(b, "x"), MiniJson.F(b, "y"), MiniJson.F(b, "z"));
                bo.transform.rotation = Quaternion.Euler(0, -MiniJson.F(b, "rot_y") * Mathf.Rad2Deg, 0);
                bo.Iniciar();
                magias.bonecos.Add(bo);
            }
            magias.Acertou += (b, dano, crit, s) =>
            {
                hud.MostrarNumero(b.transform.position + Vector3.up * 2.4f, dano + (crit ? "!" : ""), s.cor, crit);
                jogador.GanharXp(Mathf.CeilToInt(dano / 2f));
            };
            magias.DanoProprio += DanoNoJogador;
            ParticulasAmbiente();

            hud = new GameObject("HUD").AddComponent<Hud>();
            hud.Montar(mundo, Magias.DADOS, cam);
            hud.Jogar += Comecar;
            hud.MagiaClicada += Lancar;
        }

        /// <summary>Vagalumes e poeira de luz em volta do jogador.</summary>
        void ParticulasAmbiente()
        {
            var p = fx.Particulas("vagalumes", 90, new[] { new Color(1, 0.95f, 0.69f), new Color(0.85f, 1, 0.69f), Color.white }, 0.07f, 4, true, jogador.transform);
            p.transform.localPosition = new Vector3(0, 1.8f, 0);
            var forma = p.shape;
            forma.shapeType = ParticleSystemShapeType.Box;
            forma.scale = new Vector3(48, 3, 48);
            var main = p.main;
            main.startSpeed = new ParticleSystem.MinMaxCurve(0.1f, 0.3f);
            var cor = p.colorOverLifetime;
            var g = new Gradient();
            g.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) },
                      new[] { new GradientAlphaKey(0, 0), new GradientAlphaKey(1, 0.3f), new GradientAlphaKey(1, 0.7f), new GradientAlphaKey(0, 1) });
            cor.color = g;
            var tam = p.sizeOverLifetime;
            tam.enabled = false;
            p.Play();
        }

        public void Comecar()
        {
            if (jogando) return;
            jogando = true;
            cameraJogo.vitrine = false;
            cameraJogo.yaw = jogador.yaw;
            hud.Comecar();
        }

        public void Lancar(int i)
        {
            if (!jogando) return;
            var s = magias.Lancar(i);
            if (s != null) hud.MostrarMagia(s, i);
        }

        void NivelSubiu(int n)
        {
            hud.Anunciar("Subiu de nível!", "Nível " + n, 2.2f);
            magias.EfeitoNivel(jogador.transform.position);
        }

        /// <summary>Ponto de integração para inimigos e armadilhas.</summary>
        public void DanoNoJogador(int n, Vector3 de)
        {
            if (!jogando) return;
            if (!jogador.ReceberDano(n, de, magias.EscudoAtivo)) { magias.Absorver(); return; }
            if (jogador.cdDano > 0.45f) // dano aplicado agora
            {
                hud.MostrarNumero(jogador.transform.position + Vector3.up * 2.2f, "-" + n, new Color(1, 0.29f, 0.29f));
                hud.Ferido();
                cameraJogo.tremor = Mathf.Max(cameraJogo.tremor, 0.3f);
            }
        }

        void Derrotado()
        {
            hud.Derrota(true);
            _esperaRenascer = 3.6f;
        }

        void Renascer()
        {
            jogador.Renascer(_spawn, _spawnYaw);
            hud.Derrota(false);
            magias.EfeitoRenascer(jogador.transform.position);
        }

        // ------------------------------------------------------------------ entrada
        void Update()
        {
            if (hud == null) return;
            float dt = Time.deltaTime;
            if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter)) Comecar();
            if (Input.GetKeyDown(KeyCode.P)) hud.desempenhoVisivel = !hud.desempenhoVisivel;
            if (Input.GetKeyDown(KeyCode.F2)) { _qualidade = (_qualidade + 1) % 3; Visual.Qualidade(_qualidade); mundo.mostrarGrama = _qualidade < 2; }
            for (int i = 0; i < 4; i++)
                if (Input.GetKeyDown(KeyCode.Alpha1 + i) || Input.GetKeyDown(KeyCode.Keypad1 + i)) Lancar(i);
            if (jogando && Input.GetKeyDown(KeyCode.Space)) jogador.Pular();

            // arrastar gira a câmera; clique curto (fora da interface) lança o Orbe
            bool sobreUi = EventSystem.current != null && EventSystem.current.IsPointerOverGameObject();
            if (Input.GetMouseButtonDown(0) && !sobreUi) { _arrastoIni = Input.mousePosition; _arrastoMov = 0; }
            if (_arrastoMov >= 0 && Input.GetMouseButton(0))
            {
                float dx = Input.GetAxisRaw("Mouse X") * 20, dy = Input.GetAxisRaw("Mouse Y") * 20;
                _arrastoMov += Mathf.Abs(dx) + Mathf.Abs(dy);
                if (jogando) cameraJogo.Girar(dx, -dy);
            }
            if (_arrastoMov >= 0 && Input.GetMouseButtonUp(0))
            {
                if (_arrastoMov < 6 && (Input.mousePosition - _arrastoIni).magnitude < 6) Lancar(0);
                _arrastoMov = -1;
            }
            float roda = Input.mouseScrollDelta.y;
            if (jogando && Mathf.Abs(roda) > 0.01f) cameraJogo.Zoom(roda > 0 ? -1 : 1);

            float x = 0, y = 0;
            if (jogando)
            {
                if (Input.GetKey(KeyCode.W) || Input.GetKey(KeyCode.UpArrow)) y += 1;
                if (Input.GetKey(KeyCode.S) || Input.GetKey(KeyCode.DownArrow)) y -= 1;
                if (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow)) x -= 1;
                if (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow)) x += 1;
                if (Input.GetKey(KeyCode.Q)) cameraJogo.yaw -= dt * 2;
                if (Input.GetKey(KeyCode.E)) cameraJogo.yaw += dt * 2;
            }
            jogador.entrada = new Vector2(x, y);
            jogador.correndo = Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift);
            if (_esperaRenascer > 0)
            {
                _esperaRenascer -= dt;
                if (_esperaRenascer <= 0) Renascer();
            }
            hud.Atualizar(jogador, Magias.DADOS, cameraJogo.yaw, dt);
        }
    }
}
