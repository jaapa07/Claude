using UnityEngine;

namespace RPGArcano
{
    /// <summary>Desenha (uma vez) a textura do minimapa a partir de mundo.json: caminhos, praça, lago, casas,
    /// castelo, moinhos, barracas e a estação. A textura cobre ±raio metros em coordenadas do Unity
    /// (pixel x ↔ +X, pixel y ↔ +Z); o HUD só a desloca e gira.</summary>
    public static class Minimapa
    {
        static Color32[] _px;
        static int _n;
        static float _raio;

        static Color H(string hex) { ColorUtility.TryParseHtmlString("#" + hex, out var c); return c; }

        static Vector2 P(float xGltf, float zGltf) => new Vector2((-xGltf + _raio) / (2 * _raio) * _n, (zGltf + _raio) / (2 * _raio) * _n);
        static float M(float metros) => metros / (2 * _raio) * _n;

        public static Texture2D Desenhar(Mundo mundo, int n, float raio)
        {
            _n = n;
            _raio = raio;
            _px = new Color32[n * n];
            Color32 fundo = H("4a8a34");
            for (int i = 0; i < _px.Length; i++) _px[i] = fundo;
            var info = mundo.info;
            var caminhos = MiniJson.Arr(info, "caminhos");
            if (caminhos != null)
                foreach (var c in caminhos)
                {
                    bool pav = MiniJson.B(c, "pavimentado");
                    var pts = MiniJson.Arr(c, "pontos");
                    for (int k = 0; k + 1 < pts.Count; k++)
                    {
                        var a = MiniJson.Floats(pts[k]);
                        var b = MiniJson.Floats(pts[k + 1]);
                        Linha(P(a[0], a[1]), P(b[0], b[1]), M(pav ? 4.6f : 3.2f), pav ? H("d9ccae") : H("c9a46a"));
                    }
                }
            Disco(P(0, 0), M(MiniJson.F(info, "praca_raio", 13)), H("cfc4ae"));
            foreach (var m in MiniJson.Arr(info, "marcas_mapa"))
            {
                var p = P(MiniJson.F(m, "x"), MiniJson.F(m, "z"));
                switch (MiniJson.S(m, "type"))
                {
                    case "lake": Disco(p, M(MiniJson.F(m, "r", 10)), H("3aa0e8")); break;
                    case "fountain": Disco(p, M(3.4f), H("5cc8ff")); break;
                    case "castle":
                        Retangulo(p, M(10), H("e4ddcd"));
                        foreach (var d in new[] { new Vector2(-1, -1), new Vector2(1, -1), new Vector2(-1, 1), new Vector2(1, 1) })
                            Disco(p + d * M(10), M(3.6f), H("3556c8"));
                        break;
                    case "house": Retangulo(p, M(3.2f), H("8a4a2a")); break;
                    case "stall": Retangulo(p, M(1.8f), H("e2c060")); break;
                    case "mill": Disco(p, M(3.2f), H("f0e6cc")); break;
                    case "train": Disco(p, M(4.2f), Color.white); Disco(p, M(3.3f), H("e23b2e")); break;
                }
            }
            var t = new Texture2D(n, n, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, name = "minimapa" };
            t.SetPixels32(_px);
            t.Apply(true, true);
            _px = null;
            return t;
        }

        static void Ponto(int x, int y, Color32 c, float a)
        {
            if (x < 0 || y < 0 || x >= _n || y >= _n || a <= 0) return;
            int i = y * _n + x;
            _px[i] = Color32.Lerp(_px[i], c, Mathf.Clamp01(a));
        }

        static void Disco(Vector2 c, float r, Color32 cor)
        {
            for (int y = Mathf.FloorToInt(c.y - r - 1); y <= c.y + r + 1; y++)
                for (int x = Mathf.FloorToInt(c.x - r - 1); x <= c.x + r + 1; x++)
                    Ponto(x, y, cor, r - Vector2.Distance(new Vector2(x + 0.5f, y + 0.5f), c) + 0.5f);
        }

        static void Retangulo(Vector2 c, float meio, Color32 cor)
        {
            for (int y = Mathf.FloorToInt(c.y - meio); y <= c.y + meio; y++)
                for (int x = Mathf.FloorToInt(c.x - meio); x <= c.x + meio; x++)
                    Ponto(x, y, cor, 1);
        }

        static void Linha(Vector2 a, Vector2 b, float larg, Color32 cor)
        {
            float r = larg * 0.5f;
            var min = Vector2.Min(a, b) - Vector2.one * (r + 1);
            var max = Vector2.Max(a, b) + Vector2.one * (r + 1);
            var ab = b - a;
            float l2 = Mathf.Max(ab.sqrMagnitude, 1e-6f);
            for (int y = Mathf.FloorToInt(min.y); y <= max.y; y++)
                for (int x = Mathf.FloorToInt(min.x); x <= max.x; x++)
                {
                    var p = new Vector2(x + 0.5f, y + 0.5f);
                    float t = Mathf.Clamp01(Vector2.Dot(p - a, ab) / l2);
                    Ponto(x, y, cor, r - Vector2.Distance(p, a + ab * t) + 0.5f);
                }
        }

        /// <summary>Cone de visão (para cima), branco com alfa.</summary>
        public static Texture2D Cone(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
            var c = new Vector2(n / 2f, n / 2f);
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    var d = new Vector2(x + 0.5f, y + 0.5f) - c;
                    float ang = Mathf.Abs(Mathf.Atan2(d.x, d.y));
                    float a = d.y > 0 && ang < 0.5f && d.magnitude < n * 0.45f ? 1 : 0;
                    t.SetPixel(x, y, new Color(1, 1, 1, a));
                }
            t.Apply();
            return t;
        }

        /// <summary>Seta dourada do jogador apontando para cima, com borda escura.</summary>
        public static Texture2D Seta(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp };
            Vector2 topo = new Vector2(0.5f, 0.97f), dir = new Vector2(0.84f, 0.1f), meio = new Vector2(0.5f, 0.3f), esq = new Vector2(0.16f, 0.1f);
            Color ouro = H("ffd36a"), borda = H("2a1a05");
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    var p = new Vector2((x + 0.5f) / n, (y + 0.5f) / n);
                    bool dentro = Tri(p, topo, dir, meio) || Tri(p, topo, meio, esq);
                    float dist = Mathf.Min(Mathf.Min(Seg(p, topo, dir), Seg(p, dir, meio)), Mathf.Min(Seg(p, meio, esq), Seg(p, esq, topo)));
                    Color c = dentro ? (dist < 0.06f ? borda : ouro) : (dist < 0.04f ? borda : new Color(0, 0, 0, 0));
                    t.SetPixel(x, y, c);
                }
            t.Apply(true);
            return t;
        }

        static bool Tri(Vector2 p, Vector2 a, Vector2 b, Vector2 c)
        {
            float s1 = Cruz(b - a, p - a), s2 = Cruz(c - b, p - b), s3 = Cruz(a - c, p - c);
            return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
        }

        static float Cruz(Vector2 a, Vector2 b) => a.x * b.y - a.y * b.x;

        static float Seg(Vector2 p, Vector2 a, Vector2 b)
        {
            var ab = b - a;
            float t = Mathf.Clamp01(Vector2.Dot(p - a, ab) / ab.sqrMagnitude);
            return Vector2.Distance(p, a + ab * t);
        }
    }
}
