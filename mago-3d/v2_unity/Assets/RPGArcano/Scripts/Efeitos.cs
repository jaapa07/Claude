using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace RPGArcano
{
    /// <summary>Peças de efeito reutilizáveis: malhas simples (quad, plano, anel, espinho), sprites billboard do kit,
    /// círculos mágicos no chão, ondas de choque, clarões de luz e partículas (ParticleSystem configurado em código).
    /// Cada efeito temporário tem uma função de atualização chamada com k = 0..1 ao longo da vida.</summary>
    public class Efeitos : MonoBehaviour
    {
        public Mundo mundo;
        public static Mesh Quad, Plano, Anel, Espinho, Esfera;
        public Texture2D texBrilho;
        public readonly Dictionary<string, Texture2D> tex = new Dictionary<string, Texture2D>();
        public Texture2D texCirculo, texQueimado;
        Material _matBrilho, _matFumaca;

        class Temporario { public GameObject go; public float t, vida; public Action<float, float> f; }
        readonly List<Temporario> _efeitos = new List<Temporario>();

        public void Iniciar(Mundo m)
        {
            mundo = m;
            CriarMalhas();
            foreach (var n in new[] { "arcano", "fogo", "gelo", "escudo" })
                tex[n] = Materiais.Textura("vfx/" + n + "_vfx.png");
            texCirculo = Materiais.Textura("texturas/circle.png");
            texQueimado = Materiais.Textura("texturas/scorch.png");
            texBrilho = Brilho(64);
            _matBrilho = Materiais.NovoEfeito(texBrilho, Color.white, true);
            _matFumaca = Materiais.NovoEfeito(texBrilho, Color.white, false);
        }

        /// <summary>Ponto radial branco → transparente (o mesmo degradê das partículas da versão Godot).</summary>
        static Texture2D Brilho(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, name = "brilho" };
            var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float d = Vector2.Distance(new Vector2(x + 0.5f, y + 0.5f), new Vector2(n / 2f, n / 2f)) / (n / 2f);
                    float a = d < 0.35f ? Mathf.Lerp(1f, 0.55f, d / 0.35f) : Mathf.Lerp(0.55f, 0f, Mathf.Clamp01((d - 0.35f) / 0.65f));
                    px[y * n + x] = new Color(1, 1, 1, a);
                }
            t.SetPixels(px);
            t.Apply(true, true);
            return t;
        }

        static void CriarMalhas()
        {
            if (Quad != null) return;
            Quad = new Mesh { name = "quad" };
            Quad.vertices = new[] { new Vector3(-0.5f, -0.5f, 0), new Vector3(0.5f, -0.5f, 0), new Vector3(0.5f, 0.5f, 0), new Vector3(-0.5f, 0.5f, 0) };
            Quad.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, 1), new Vector2(0, 1) };
            Quad.triangles = new[] { 0, 2, 1, 0, 3, 2 };
            Quad.RecalculateNormals();
            Quad.bounds = new Bounds(Vector3.zero, Vector3.one * 2); // o billboard gira no shader
            Plano = new Mesh { name = "plano" };
            Plano.vertices = new[] { new Vector3(-0.5f, 0, -0.5f), new Vector3(0.5f, 0, -0.5f), new Vector3(0.5f, 0, 0.5f), new Vector3(-0.5f, 0, 0.5f) };
            Plano.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, 1), new Vector2(0, 1) };
            Plano.triangles = new[] { 0, 2, 1, 0, 3, 2 };
            Plano.RecalculateNormals();
            Plano.RecalculateBounds();
            // anel achatado (raio interno 0,82, externo 1)
            const int S = 48;
            var v = new List<Vector3>();
            var tri = new List<int>();
            for (int i = 0; i <= S; i++)
            {
                float a = i * Mathf.PI * 2 / S;
                v.Add(new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * 0.82f);
                v.Add(new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)));
                if (i < S) { int b = i * 2; tri.AddRange(new[] { b, b + 1, b + 2, b + 1, b + 3, b + 2 }); }
            }
            Anel = new Mesh { name = "anel" };
            Anel.SetVertices(v);
            Anel.SetTriangles(tri, 0);
            Anel.RecalculateNormals();
            Anel.RecalculateBounds();
            // espinho de gelo: pirâmide de 4 lados, base em y = 0, ponta em y = 1,9
            Espinho = new Mesh { name = "espinho" };
            var ev = new List<Vector3>();
            var et = new List<int>();
            for (int i = 0; i < 4; i++)
            {
                float a0 = i * Mathf.PI / 2, a1 = (i + 1) * Mathf.PI / 2;
                int b = ev.Count;
                ev.Add(new Vector3(Mathf.Cos(a0) * 0.32f, 0, Mathf.Sin(a0) * 0.32f));
                ev.Add(new Vector3(0, 1.9f, 0));
                ev.Add(new Vector3(Mathf.Cos(a1) * 0.32f, 0, Mathf.Sin(a1) * 0.32f));
                et.AddRange(new[] { b, b + 1, b + 2 });
            }
            Espinho.SetVertices(ev);
            Espinho.SetTriangles(et, 0);
            Espinho.RecalculateNormals();
            Espinho.RecalculateBounds();
            var tmp = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            Esfera = tmp.GetComponent<MeshFilter>().sharedMesh; // raio 0,5
            Destroy(tmp);
        }

        public void Registrar(GameObject go, float vida, Action<float, float> f)
        {
            _efeitos.Add(new Temporario { go = go, vida = vida, f = f });
        }

        void Update()
        {
            float dt = Time.deltaTime;
            for (int k = _efeitos.Count - 1; k >= 0; k--)
            {
                var e = _efeitos[k];
                if (e.go == null) { _efeitos.RemoveAt(k); continue; }
                e.t += dt;
                float kk = Mathf.Clamp01(e.t / e.vida);
                e.f(kk, dt);
                if (kk >= 1)
                {
                    foreach (var r in e.go.GetComponentsInChildren<Renderer>())
                        if (r.sharedMaterial != null && r.sharedMaterial.name == "temporario") Destroy(r.sharedMaterial);
                    Destroy(e.go);
                    _efeitos.RemoveAt(k);
                }
            }
        }

        public GameObject Malha(string nome, Mesh m, Material mat, Transform pai = null)
        {
            var go = new GameObject(nome);
            go.transform.SetParent(pai != null ? pai : transform, false);
            go.AddComponent<MeshFilter>().sharedMesh = m;
            var r = go.AddComponent<MeshRenderer>();
            r.sharedMaterial = mat;
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            return go;
        }

        /// <summary>Sprite do kit de frente para a câmera: aparece, gira, cresce e some. seguir: posição a cada quadro.</summary>
        public Material Sprite(string nome, Vector3 pos, float tam, float vida, float giro = 0, float cresce = 0.4f, float pico = 0.2f, float op = 1, Func<Vector3> seguir = null)
        {
            var m = new Material(Materiais.Sprite) { name = "temporario" };
            m.SetTexture("_Textura", tex[nome]);
            var go = Malha("sprite_" + nome, Quad, m);
            go.transform.position = pos;
            float r0 = UnityEngine.Random.value * Mathf.PI * 2;
            Registrar(go, vida, (k, dt) =>
            {
                if (seguir != null) go.transform.position = seguir();
                float a = k < pico ? k / pico : 1 - (k - pico) / (1 - pico);
                m.SetFloat("_Opacidade", op * a * a * (3 - 2 * a));
                m.SetFloat("_Giro", r0 + giro * k * vida);
                go.transform.localScale = Vector3.one * tam * (1 - cresce + cresce * Mathf.Min(1, k / pico) + cresce * 0.5f * k);
            });
            return m;
        }

        /// <summary>Plano com textura deitado no chão (círculo mágico, marca de queimado).</summary>
        public GameObject PlanoTextura(Texture t, Color cor, float tam, bool aditivo, out Material m)
        {
            var c = aditivo ? new Color(cor.r * 1.4f, cor.g * 1.4f, cor.b * 1.4f, 1) : new Color(cor.r, cor.g, cor.b, 1);
            m = Materiais.NovoEfeito(t, c, aditivo);
            m.name = "temporario";
            m.renderQueue = (int)RenderQueue.Transparent - 5;
            var go = Malha("plano", Plano, m);
            go.transform.localScale = Vector3.one * tam;
            return go;
        }

        public void Circulo(Vector3 pos, Color cor, float tam, float vida = 0.7f, float giro = 1.5f, float cresce = 0.25f)
        {
            var go = PlanoTextura(texCirculo, cor, tam, true, out var m);
            go.transform.position = new Vector3(pos.x, mundo.Altura(pos.x, pos.z) + 0.07f, pos.z);
            var c0 = m.GetColor("_Cor");
            float ang = 0;
            Registrar(go, vida, (k, dt) =>
            {
                ang += dt * giro * Mathf.Rad2Deg;
                go.transform.rotation = Quaternion.Euler(0, ang, 0);
                go.transform.localScale = Vector3.one * tam * (1 + cresce * k) * (k < 0.15f ? k / 0.15f : 1);
                c0.a = k < 0.15f ? k / 0.15f : 1 - Mathf.Pow((k - 0.15f) / 0.85f, 2);
                m.SetColor("_Cor", c0);
            });
        }

        /// <summary>Onda de choque: anel achatado no chão ou esfera expandindo.</summary>
        public void Choque(Vector3 pos, Color cor, float tam, float vida = 0.45f, bool achatado = true)
        {
            var m = Materiais.NovoEfeito(null, cor * 2, true);
            m.name = "temporario";
            var go = Malha("choque", achatado ? Anel : Esfera, m);
            go.transform.position = pos;
            Registrar(go, vida, (k, dt) =>
            {
                float e = 0.2f + tam * Mathf.Sqrt(k);
                go.transform.localScale = achatado ? new Vector3(e, 0.15f, e) : Vector3.one * e * 2;
                var c = cor * 2;
                c.a = (1 - k) * (achatado ? 1 : 0.6f);
                m.SetColor("_Cor", c);
            });
        }

        public void Clarao(Vector3 pos, Color cor, float energia, float vida = 0.35f)
        {
            var go = new GameObject("clarao");
            go.transform.SetParent(transform, false);
            go.transform.position = pos;
            var l = go.AddComponent<Light>();
            l.type = LightType.Point;
            l.color = cor;
            l.range = 9;
            l.shadows = LightShadows.None;
            float e0 = energia * 0.6f;
            l.intensity = e0;
            Registrar(go, vida, (k, dt) => l.intensity = e0 * (1 - k) * (1 - k));
        }

        // ------------------------------------------------------------------ partículas
        public ParticleSystem Particulas(string nome, int qtd, Color[] cores, float tam, float vida, bool aditivo = true, Transform pai = null)
        {
            var go = new GameObject(nome);
            go.transform.SetParent(pai != null ? pai : transform, false);
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.playOnAwake = false;
            main.loop = true;
            main.duration = 1;
            main.maxParticles = Mathf.Max(1, qtd) * 2;
            main.startLifetime = new ParticleSystem.MinMaxCurve(vida * 0.8f, vida);
            main.startSize = new ParticleSystem.MinMaxCurve(tam * 0.6f, tam * 1.2f);
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            main.startSpeed = 0;
            main.gravityModifier = 0;
            var grad = new Gradient();
            var ck = new GradientColorKey[Mathf.Clamp(cores.Length, 1, 8)];
            for (int i = 0; i < ck.Length; i++) ck[i] = new GradientColorKey(cores[i], ck.Length == 1 ? 0 : i / (float)(ck.Length - 1));
            grad.SetKeys(ck, new[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(1, 1) });
            main.startColor = new ParticleSystem.MinMaxGradient(grad) { mode = ParticleSystemGradientMode.RandomColor };
            var em = ps.emission;
            em.rateOverTime = qtd / vida;
            var forma = ps.shape;
            forma.enabled = true;
            forma.shapeType = ParticleSystemShapeType.Sphere;
            forma.radius = 0.12f;
            var col = ps.colorOverLifetime;
            col.enabled = true;
            var fade = new Gradient();
            fade.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(Color.white, 1) },
                         new[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(0, 1) });
            col.color = fade;
            var tamVida = ps.sizeOverLifetime;
            tamVida.enabled = true;
            tamVida.size = new ParticleSystem.MinMaxCurve(1, AnimationCurve.Linear(0, 1, 1, aditivo ? 0.15f : 1.8f));
            var r = go.GetComponent<ParticleSystemRenderer>();
            r.sharedMaterial = aditivo ? _matBrilho : _matFumaca;
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            r.renderMode = ParticleSystemRenderMode.Billboard;
            return ps;
        }

        /// <summary>Rajada única de partículas.</summary>
        public ParticleSystem Explosao(Vector3 pos, int qtd, Color[] cores, float vel = 5, float tam = 0.35f, float vida = 0.7f, float grav = -4, float arrasto = 2.5f, float subir = 0, bool aditivo = true)
        {
            var ps = Particulas("explosao", qtd, cores, tam, vida, aditivo);
            ps.transform.position = pos;
            var main = ps.main;
            main.loop = false;
            main.startSpeed = new ParticleSystem.MinMaxCurve(vel * 0.35f, vel * 1.1f);
            main.gravityModifier = -(grav + subir) / 9.81f;
            main.stopAction = ParticleSystemStopAction.Destroy;
            var em = ps.emission;
            em.rateOverTime = 0;
            em.SetBursts(new[] { new ParticleSystem.Burst(0, (short)qtd) });
            var forma = ps.shape;
            forma.radius = 0.05f;
            var lv = ps.limitVelocityOverLifetime;
            lv.enabled = true;
            lv.limit = 1000;
            lv.drag = arrasto * 0.6f;
            lv.multiplyDragByParticleSize = false;
            lv.multiplyDragByParticleVelocity = false;
            ps.Play();
            return ps;
        }

        /// <summary>Rastro contínuo (preso a um projétil).</summary>
        public ParticleSystem Rastro(Transform pai, Color[] cores, float tam, float vida, int qtd, float vel = 0.6f, float grav = 0)
        {
            var ps = Particulas("rastro", qtd, cores, tam, vida, true, pai);
            var main = ps.main;
            main.startSpeed = new ParticleSystem.MinMaxCurve(0, vel);
            main.gravityModifier = -grav / 9.81f;
            ps.Play();
            return ps;
        }

        /// <summary>Solta o rastro do projétil: para de emitir e some quando as partículas acabarem.</summary>
        public void Soltar(ParticleSystem ps)
        {
            if (ps == null) return;
            ps.transform.SetParent(transform, true);
            ps.Stop(false, ParticleSystemStopBehavior.StopEmitting);
            var main = ps.main;
            main.stopAction = ParticleSystemStopAction.Destroy;
        }
    }
}
