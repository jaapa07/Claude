using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace RPGArcano
{
    /// <summary>Interface montada em código (uGUI): retrato com vida/mana/XP e nível, minimapa circular que gira com a
    /// câmera, barra das 4 magias com recarga, ajuda, nome da magia, faixa central (nível/derrota), vinheta de dano,
    /// números de dano flutuantes e a tela inicial.</summary>
    public class Hud : MonoBehaviour
    {
        public event Action Jogar;
        public event Action<int> MagiaClicada;

        static readonly Color OURO = new Color32(0xf2, 0xc9, 0x4c, 255);
        static readonly Color OURO_CLARO = new Color32(0xff, 0xe0, 0x8a, 255);
        static readonly Color PAINEL = new Color(0.04f, 0.05f, 0.16f, 0.78f);

        Font _cinzel, _nunito;
        Sprite _arredondado, _circulo, _anel;
        RectTransform _jogo, _inicio;
        CanvasGroup _grupoJogo, _grupoInicio;
        Image _hp, _mp, _xp;
        Text _hpTxt, _mpTxt, _nivelTxt, _nomeMagia, _faixa, _faixaSub, _desempenho;
        CanvasGroup _faixaGrupo;
        RawImage _vinheta, _mapa;
        RectTransform _seta, _norte, _mapaMascara;
        float _escalaMapa, _raioMapa;
        readonly List<(Image recarga, Text seg, Image icone, RectTransform rt)> _slots = new List<(Image, Text, Image, RectTransform)>();
        float _nomeT, _faixaT, _dano, _inicioFade = -1, _jogoFade = -1;
        bool _derrota;
        public bool desempenhoVisivel;
        float _fpsAcum; int _fpsQuadros; float _fps;

        class Numero { public Text t; public Vector3 pos; public float vida, idade; }
        readonly List<Numero> _numeros = new List<Numero>();
        Camera _cam;

        // ------------------------------------------------------------------ montagem
        public void Montar(Mundo mundo, Magia[] magias, Camera cam)
        {
            _cam = cam;
            _cinzel = Resources.Load<Font>("RPGArcano/Fontes/Cinzel");
            _nunito = Resources.Load<Font>("RPGArcano/Fontes/Nunito");
            var padrao = Resources.GetBuiltinResource<Font>(FontePadrao());
            if (_cinzel == null) _cinzel = padrao;
            if (_nunito == null) _nunito = padrao;
            _arredondado = Arredondado(64, 14);
            _circulo = Circulo(128, 0);
            _anel = Circulo(128, 0.86f);

            var canvas = gameObject.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 10;
            var esc = gameObject.AddComponent<CanvasScaler>();
            esc.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            esc.referenceResolution = new Vector2(1280, 720);
            esc.matchWidthOrHeight = 0.5f;
            gameObject.AddComponent<GraphicRaycaster>();
            if (FindObjectOfType<EventSystem>() == null)
            {
                var es = new GameObject("EventSystem");
                es.AddComponent<EventSystem>();
                es.AddComponent<StandaloneInputModule>();
            }

            _jogo = Ret("Jogo", transform);
            Esticar(_jogo);
            _grupoJogo = _jogo.gameObject.AddComponent<CanvasGroup>();
            _vinheta = new GameObject("Vinheta", typeof(RectTransform)).AddComponent<RawImage>();
            _vinheta.transform.SetParent(_jogo, false);
            Esticar(_vinheta.rectTransform);
            _vinheta.texture = TexturaVinheta(256);
            _vinheta.raycastTarget = false;
            _vinheta.color = new Color(0.8f, 0, 0, 0);

            Retrato();
            MontarMinimapa(mundo);
            BarraMagias(magias);
            Ajuda();
            _nomeMagia = Rotulo(_jogo, "", _cinzel, 30, Color.white, TextAnchor.MiddleCenter);
            Ancorar(_nomeMagia.rectTransform, new Vector2(0.5f, 0), new Vector2(0, 175), new Vector2(600, 44));
            Contorno(_nomeMagia.gameObject, new Color(0, 0, 0, 0.7f));
            _nomeMagia.color = new Color(1, 1, 1, 0);

            var faixa = Ret("Faixa", _jogo);
            Ancorar(faixa, new Vector2(0.5f, 1), new Vector2(0, -210), new Vector2(900, 120));
            _faixaGrupo = faixa.gameObject.AddComponent<CanvasGroup>();
            _faixaGrupo.alpha = 0;
            _faixaGrupo.blocksRaycasts = false;
            _faixaSub = Rotulo(faixa, "", _nunito, 20, OURO, TextAnchor.MiddleCenter);
            Ancorar(_faixaSub.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -16), new Vector2(900, 30));
            _faixa = Rotulo(faixa, "", _cinzel, 50, new Color32(0xff, 0xf3, 0xcf, 255), TextAnchor.MiddleCenter);
            Ancorar(_faixa.rectTransform, new Vector2(0.5f, 1), new Vector2(0, -66), new Vector2(900, 70));
            Contorno(_faixa.gameObject, new Color(0.1f, 0.05f, 0.2f, 0.85f));
            Contorno(_faixaSub.gameObject, new Color(0, 0, 0, 0.7f));

            _desempenho = Rotulo(_jogo, "", _nunito, 14, new Color32(0xc8, 0xd0, 0xff, 255), TextAnchor.UpperLeft);
            Ancorar(_desempenho.rectTransform, new Vector2(0, 1), new Vector2(16 + 200, -140), new Vector2(400, 24));
            Contorno(_desempenho.gameObject, Color.black);
            _desempenho.enabled = false;
            _jogo.gameObject.SetActive(false);
            TelaInicial();
        }

        static string FontePadrao()
        {
#if UNITY_2022_2_OR_NEWER
            return "LegacyRuntime.ttf";
#else
            return "Arial.ttf";
#endif
        }

        // ------------------------------------------------------------------ peças
        static RectTransform Ret(string nome, Transform pai)
        {
            var go = new GameObject(nome, typeof(RectTransform));
            go.transform.SetParent(pai, false);
            return (RectTransform)go.transform;
        }

        static void Esticar(RectTransform r)
        {
            r.anchorMin = Vector2.zero;
            r.anchorMax = Vector2.one;
            r.offsetMin = r.offsetMax = Vector2.zero;
        }

        /// <summary>Ancora pelo ponto (0..1 da tela) com pivô no mesmo ponto.</summary>
        static void Ancorar(RectTransform r, Vector2 ancora, Vector2 pos, Vector2 tam)
        {
            r.anchorMin = r.anchorMax = ancora;
            r.pivot = ancora;
            r.anchoredPosition = pos;
            r.sizeDelta = tam;
        }

        Image Caixa(Transform pai, string nome, Color cor)
        {
            var img = Ret(nome, pai).gameObject.AddComponent<Image>();
            img.sprite = _arredondado;
            img.type = Image.Type.Sliced;
            img.color = cor;
            return img;
        }

        Image PainelComBorda(Transform pai, string nome)
        {
            var borda = Caixa(pai, nome, new Color(OURO.r, OURO.g, OURO.b, 0.55f));
            var dentro = Caixa(borda.transform, "fundo", PAINEL);
            var r = dentro.rectTransform;
            Esticar(r);
            r.offsetMin = new Vector2(2, 2);
            r.offsetMax = new Vector2(-2, -2);
            dentro.raycastTarget = false;
            return borda;
        }

        static Text Rotulo(Transform pai, string texto, Font f, int tam, Color cor, TextAnchor al)
        {
            var t = Ret("texto", pai).gameObject.AddComponent<Text>();
            t.font = f;
            t.fontSize = tam;
            t.color = cor;
            t.text = texto;
            t.alignment = al;
            t.horizontalOverflow = HorizontalWrapMode.Overflow;
            t.verticalOverflow = VerticalWrapMode.Overflow;
            t.raycastTarget = false;
            return t;
        }

        static void Contorno(GameObject go, Color cor)
        {
            var o = go.AddComponent<Outline>();
            o.effectColor = cor;
            o.effectDistance = new Vector2(1.5f, -1.5f);
        }

        Image Barra(Transform pai, Color cor, Vector2 pos, Vector2 tam, out Text texto)
        {
            var fundo = Caixa(pai, "barra", new Color(0, 0, 0, 0.55f));
            Ancorar(fundo.rectTransform, new Vector2(0, 1), pos, tam);
            var enchimento = Caixa(fundo.transform, "valor", cor);
            enchimento.type = Image.Type.Filled;
            enchimento.fillMethod = Image.FillMethod.Horizontal;
            enchimento.sprite = null;
            var r = enchimento.rectTransform;
            Esticar(r);
            r.offsetMin = new Vector2(2, 2);
            r.offsetMax = new Vector2(-2, -2);
            texto = Rotulo(fundo.transform, "", _nunito, 12, Color.white, TextAnchor.MiddleCenter);
            Esticar(texto.rectTransform);
            Contorno(texto.gameObject, new Color(0, 0, 0, 0.8f));
            return enchimento;
        }

        void Retrato()
        {
            var p = PainelComBorda(_jogo, "Retrato");
            Ancorar(p.rectTransform, new Vector2(0, 1), new Vector2(14, -14), new Vector2(330, 92));
            // moldura dourada com o rosto do mago recortado num círculo
            var mascara = Ret("rosto", p.transform);
            Ancorar(mascara, new Vector2(0, 1), new Vector2(12, -12), new Vector2(68, 68));
            var mi = mascara.gameObject.AddComponent<Image>();
            mi.sprite = _circulo;
            mi.color = new Color32(0x2a, 0x20, 0x70, 255);
            mascara.gameObject.AddComponent<Mask>().showMaskGraphic = true;
            var rosto = Ret("img", mascara).gameObject.AddComponent<RawImage>();
            Esticar(rosto.rectTransform);
            rosto.texture = Materiais.Textura("texturas/rosto_piscando.png");
            rosto.uvRect = new Rect(330f / 2048, 1 - 690f / 1024, 360f / 2048, 360f / 1024);
            rosto.raycastTarget = false;
            var aro = Ret("aro", p.transform).gameObject.AddComponent<Image>();
            Ancorar(aro.rectTransform, new Vector2(0, 1), new Vector2(10, -10), new Vector2(72, 72));
            aro.sprite = _anel;
            aro.color = OURO;
            aro.raycastTarget = false;
            // nível
            var nv = Ret("nivel", p.transform).gameObject.AddComponent<Image>();
            Ancorar(nv.rectTransform, new Vector2(0, 1), new Vector2(4, -58), new Vector2(30, 30));
            nv.sprite = _circulo;
            nv.color = new Color32(0x1a, 0x10, 0x30, 255);
            _nivelTxt = Rotulo(nv.transform, "Nv\n1", _nunito, 10, OURO, TextAnchor.MiddleCenter);
            _nivelTxt.lineSpacing = 0.8f;
            Esticar(_nivelTxt.rectTransform);
            var nome = Rotulo(p.transform, "APRENDIZ ARCANO", _cinzel, 16, new Color32(0xff, 0xf3, 0xcf, 255), TextAnchor.MiddleLeft);
            Ancorar(nome.rectTransform, new Vector2(0, 1), new Vector2(92, -10), new Vector2(220, 22));
            _hp = Barra(p.transform, new Color32(0xe2, 0x3b, 0x3b, 255), new Vector2(92, -34), new Vector2(224, 16), out _hpTxt);
            _mp = Barra(p.transform, new Color32(0x3b, 0x7b, 0xe2, 255), new Vector2(92, -54), new Vector2(224, 16), out _mpTxt);
            _xp = Barra(p.transform, OURO, new Vector2(92, -74), new Vector2(224, 8), out var xpTxt);
            xpTxt.enabled = false;
        }

        void MontarMinimapa(Mundo mundo)
        {
            const float TAM = 170;
            var borda = Ret("Minimapa", _jogo);
            Ancorar(borda, new Vector2(1, 1), new Vector2(-14, -14), new Vector2(TAM + 8, TAM + 8));
            var aro = borda.gameObject.AddComponent<Image>();
            aro.sprite = _circulo;
            aro.color = OURO;
            _mapaMascara = Ret("mascara", borda);
            Ancorar(_mapaMascara, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(TAM, TAM));
            var mi = _mapaMascara.gameObject.AddComponent<Image>();
            mi.sprite = _circulo;
            mi.color = new Color32(0x4a, 0x8a, 0x34, 255);
            _mapaMascara.gameObject.AddComponent<Mask>().showMaskGraphic = true;
            _raioMapa = 180;
            var tex = Minimapa.Desenhar(mundo, 1024, _raioMapa);
            _escalaMapa = TAM / 2f / 110f * 1.4f; // px de tela por metro (o mesmo enquadramento da versão Godot)
            _mapa = Ret("mapa", _mapaMascara).gameObject.AddComponent<RawImage>();
            _mapa.texture = tex;
            _mapa.raycastTarget = false;
            var r = _mapa.rectTransform;
            r.anchorMin = r.anchorMax = new Vector2(0.5f, 0.5f);
            r.sizeDelta = Vector2.one * _raioMapa * 2 * _escalaMapa;
            // cone de visão e seta do jogador (fixos: o mapa é que gira)
            var cone = Ret("cone", _mapaMascara).gameObject.AddComponent<RawImage>();
            cone.texture = Minimapa.Cone(128);
            cone.color = new Color(1, 1, 1, 0.13f);
            cone.raycastTarget = false;
            Ancorar(cone.rectTransform, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(TAM, TAM));
            var seta = Ret("seta", _mapaMascara).gameObject.AddComponent<RawImage>();
            seta.texture = Minimapa.Seta(64);
            seta.raycastTarget = false;
            _seta = seta.rectTransform;
            Ancorar(_seta, new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(26, 26));
            _seta.pivot = new Vector2(0.5f, 0.5f);
            var n = Ret("norte", borda).gameObject.AddComponent<Image>();
            n.sprite = _circulo;
            n.color = new Color32(0x1a, 0x10, 0x30, 255);
            _norte = n.rectTransform;
            _norte.anchorMin = _norte.anchorMax = new Vector2(0.5f, 0.5f);
            _norte.sizeDelta = new Vector2(20, 20);
            var nt = Rotulo(n.transform, "N", _cinzel, 12, OURO, TextAnchor.MiddleCenter);
            Esticar(nt.rectTransform);
        }

        void BarraMagias(Magia[] magias)
        {
            var p = PainelComBorda(_jogo, "Magias");
            const float SLOT = 64, ESP = 10;
            float largura = magias.Length * SLOT + (magias.Length - 1) * ESP + 24;
            Ancorar(p.rectTransform, new Vector2(0.5f, 0), new Vector2(0, 14), new Vector2(largura, SLOT + 24));
            var icones = new[] { "vfx/arcano_vfx.png", "vfx/fogo_vfx.png", "vfx/gelo_vfx.png", "vfx/escudo_vfx.png" };
            for (int i = 0; i < magias.Length; i++)
            {
                int idx = i;
                var s = magias[i];
                var slot = Caixa(p.transform, "slot" + i, new Color(s.cor.r * 0.35f, s.cor.g * 0.35f, s.cor.b * 0.35f, 0.95f));
                Ancorar(slot.rectTransform, new Vector2(0, 0.5f), new Vector2(12 + i * (SLOT + ESP), 0), new Vector2(SLOT, SLOT));
                var b = slot.gameObject.AddComponent<Button>();
                b.targetGraphic = slot;
                b.onClick.AddListener(() => MagiaClicada?.Invoke(idx));
                var icone = Ret("icone", slot.transform).gameObject.AddComponent<Image>();
                var tex = Materiais.Textura(icones[i]);
                icone.sprite = Sprite.Create(tex, new Rect(0, 0, tex.width, tex.height), new Vector2(0.5f, 0.5f));
                icone.preserveAspect = true;
                icone.raycastTarget = false;
                Esticar(icone.rectTransform);
                icone.rectTransform.offsetMin = new Vector2(4, 4);
                icone.rectTransform.offsetMax = new Vector2(-4, -4);
                var rec = Ret("recarga", slot.transform).gameObject.AddComponent<Image>();
                rec.sprite = _arredondado;
                rec.color = new Color(0.02f, 0.02f, 0.08f, 0.72f);
                rec.type = Image.Type.Filled;
                rec.fillMethod = Image.FillMethod.Radial360;
                rec.fillOrigin = (int)Image.Origin360.Top;
                rec.fillClockwise = false;
                rec.fillAmount = 0;
                rec.raycastTarget = false;
                Esticar(rec.rectTransform);
                var seg = Rotulo(slot.transform, "", _cinzel, 24, Color.white, TextAnchor.MiddleCenter);
                Esticar(seg.rectTransform);
                Contorno(seg.gameObject, Color.black);
                var tecla = Rotulo(slot.transform, (i + 1).ToString(), _nunito, 12, OURO, TextAnchor.UpperLeft);
                Ancorar(tecla.rectTransform, new Vector2(0, 1), new Vector2(5, -2), new Vector2(20, 16));
                Contorno(tecla.gameObject, Color.black);
                var custo = Rotulo(slot.transform, s.custo.ToString(), _nunito, 11, new Color32(0x9c, 0xc4, 0xff, 255), TextAnchor.LowerRight);
                Ancorar(custo.rectTransform, new Vector2(1, 0), new Vector2(-5, 2), new Vector2(24, 16));
                Contorno(custo.gameObject, Color.black);
                _slots.Add((rec, seg, icone, icone.rectTransform));
            }
        }

        void Ajuda()
        {
            var p = PainelComBorda(_jogo, "Ajuda");
            Ancorar(p.rectTransform, new Vector2(0, 0), new Vector2(14, 14), new Vector2(250, 104));
            var t = Rotulo(p.transform, "[WASD] andar   [Shift] correr\n[Espaço] pular\n[1]–[4] ou clique: magias\nArraste: girar câmera · roda: zoom\n[P] desempenho",
                _nunito, 13, new Color32(0xe8, 0xea, 0xff, 255), TextAnchor.UpperLeft);
            Esticar(t.rectTransform);
            t.rectTransform.offsetMin = new Vector2(12, 8);
            t.rectTransform.offsetMax = new Vector2(-8, -8);
        }

        void TelaInicial()
        {
            _inicio = Ret("Inicio", transform);
            Esticar(_inicio);
            _grupoInicio = _inicio.gameObject.AddComponent<CanvasGroup>();
            var fundo = Ret("fundo", _inicio).gameObject.AddComponent<RawImage>();
            Esticar(fundo.rectTransform);
            fundo.texture = DegradeHorizontal(new Color(0.04f, 0.05f, 0.16f, 0.92f), 0.62f);
            fundo.raycastTarget = false;
            var selo = Rotulo(_inicio, "✦ VERSÃO UNITY", _nunito, 16, OURO, TextAnchor.UpperLeft);
            Ancorar(selo.rectTransform, new Vector2(0, 1), new Vector2(80, -150), new Vector2(500, 24));
            var titulo = Rotulo(_inicio, "RPG Arcano", _cinzel, 64, new Color32(0xff, 0xf3, 0xcf, 255), TextAnchor.UpperLeft);
            Ancorar(titulo.rectTransform, new Vector2(0, 1), new Vector2(80, -182), new Vector2(600, 80));
            Contorno(titulo.gameObject, new Color(0.1f, 0.05f, 0.2f, 0.8f));
            var sub = Rotulo(_inicio, "Aprendiz de mago na vila do castelo.\nTreine as quatro magias nos bonecos da arena.", _nunito, 20, new Color32(0xdf, 0xe4, 0xff, 255), TextAnchor.UpperLeft);
            Ancorar(sub.rectTransform, new Vector2(0, 1), new Vector2(80, -272), new Vector2(600, 60));
            var botao = Caixa(_inicio, "Jogar", OURO);
            Ancorar(botao.rectTransform, new Vector2(0, 1), new Vector2(80, -350), new Vector2(220, 56));
            var b = botao.gameObject.AddComponent<Button>();
            var cores = b.colors;
            cores.normalColor = Color.white;
            cores.highlightedColor = new Color(1.1f, 1.1f, 1.05f);
            cores.pressedColor = new Color(0.85f, 0.8f, 0.7f);
            b.colors = cores;
            b.onClick.AddListener(() => Jogar?.Invoke());
            var bt = Rotulo(botao.transform, "JOGAR", _cinzel, 24, new Color32(0x1a, 0x10, 0x30, 255), TextAnchor.MiddleCenter);
            Esticar(bt.rectTransform);
            var dica = Rotulo(_inicio, "Enter também começa · WASD andar · Shift correr · Espaço pular · 1–4 magias", _nunito, 15, new Color32(0xaa, 0xb3, 0xe8, 255), TextAnchor.UpperLeft);
            Ancorar(dica.rectTransform, new Vector2(0, 1), new Vector2(80, -424), new Vector2(800, 24));
        }

        // ------------------------------------------------------------------ texturas geradas
        static Sprite Arredondado(int n, int raio)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp, name = "arredondado" };
            var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float dx = Mathf.Max(raio - x - 0.5f, x + 0.5f - (n - raio), 0);
                    float dy = Mathf.Max(raio - y - 0.5f, y + 0.5f - (n - raio), 0);
                    float d = Mathf.Sqrt(dx * dx + dy * dy);
                    px[y * n + x] = new Color(1, 1, 1, Mathf.Clamp01(raio - d + 0.5f));
                }
            t.SetPixels(px);
            t.Apply();
            return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(0.5f, 0.5f), 100, 0, SpriteMeshType.FullRect, new Vector4(raio, raio, raio, raio));
        }

        /// <summary>Disco (furo = 0) ou anel (furo = raio interno relativo).</summary>
        static Sprite Circulo(int n, float furo)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, name = "circulo" };
            var px = new Color[n * n];
            float r = n / 2f;
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float d = Vector2.Distance(new Vector2(x + 0.5f, y + 0.5f), new Vector2(r, r));
                    float a = Mathf.Clamp01(r - d);
                    if (furo > 0) a *= Mathf.Clamp01(d - r * furo);
                    px[y * n + x] = new Color(1, 1, 1, a);
                }
            t.SetPixels(px);
            t.Apply();
            return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(0.5f, 0.5f));
        }

        static Texture2D TexturaVinheta(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
            var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float d = Vector2.Distance(new Vector2((x + 0.5f) / n, (y + 0.5f) / n), new Vector2(0.5f, 0.5f));
                    float a = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.35f, 0.85f, d));
                    px[y * n + x] = new Color(1, 1, 1, a);
                }
            t.SetPixels(px);
            t.Apply();
            return t;
        }

        static Texture2D DegradeHorizontal(Color c, float ate)
        {
            const int N = 256;
            var t = new Texture2D(N, 1, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
            for (int x = 0; x < N; x++)
            {
                var k = c;
                k.a = c.a * (1 - Mathf.Clamp01(x / (N * ate)));
                t.SetPixel(x, 0, k);
            }
            t.Apply();
            return t;
        }

        // ------------------------------------------------------------------ estado
        public void Comecar()
        {
            _inicioFade = 0;
            _jogo.gameObject.SetActive(true);
            _grupoJogo.alpha = 0;
            _jogoFade = 0;
        }

        public void Atualizar(Jogador j, Magia[] magias, float yawCamera, float dt)
        {
            if (_inicioFade >= 0)
            {
                _inicioFade += dt;
                _grupoInicio.alpha = 1 - _inicioFade / 0.5f;
                if (_inicioFade >= 0.5f) { _inicio.gameObject.SetActive(false); _inicioFade = -1; }
            }
            if (_jogoFade >= 0)
            {
                _jogoFade += dt;
                _grupoJogo.alpha = Mathf.Clamp01(_jogoFade / 0.6f);
                if (_jogoFade >= 0.6f) _jogoFade = -1;
            }
            _hp.fillAmount = j.hp / 100f;
            _hpTxt.text = $"{Mathf.RoundToInt(j.hp)} / 100";
            _mp.fillAmount = j.mp / 100f;
            _mpTxt.text = $"{Mathf.FloorToInt(j.mp)} / 100";
            _xp.fillAmount = j.xp / (float)j.XpNecessario();
            _nivelTxt.text = "Nv\n" + j.nivel;
            for (int i = 0; i < _slots.Count; i++)
            {
                var s = _slots[i];
                s.recarga.fillAmount = j.recargas[i] / magias[i].cd;
                s.seg.text = j.recargas[i] > 0.95f ? Mathf.CeilToInt(j.recargas[i]).ToString() : "";
                s.icone.color = j.mp >= magias[i].custo ? Color.white : new Color(0.5f, 0.5f, 0.6f, 0.6f);
                s.rt.localScale = Vector3.Lerp(s.rt.localScale, Vector3.one, 1 - Mathf.Exp(-10 * dt));
            }
            // minimapa: o mapa gira com a câmera e desliza com o jogador
            var p = j.transform.position;
            _mapa.rectTransform.pivot = new Vector2((p.x + _raioMapa) / (2 * _raioMapa), (p.z + _raioMapa) / (2 * _raioMapa));
            _mapa.rectTransform.anchoredPosition = Vector2.zero;
            _mapa.rectTransform.localRotation = Quaternion.Euler(0, 0, yawCamera * Mathf.Rad2Deg);
            _seta.localRotation = Quaternion.Euler(0, 0, (yawCamera - j.yaw) * Mathf.Rad2Deg);
            float rn = _mapaMascara.sizeDelta.x * 0.5f;
            // norte do mapa = -Z; com o mapa girado pelo rumo da câmera ele cai em (sen, -cos)
            _norte.anchoredPosition = new Vector2(Mathf.Sin(yawCamera), -Mathf.Cos(yawCamera)) * (rn + 4);
            _nomeT -= dt;
            var cn = _nomeMagia.color;
            cn.a = Mathf.Clamp01(_nomeT * 3);
            _nomeMagia.color = cn;
            _faixaT -= dt;
            if (!_derrota) _faixaGrupo.alpha = Mathf.Clamp01(_faixaT * 2.5f);
            _dano = Mathf.Max(0, _dano - dt * 2);
            _vinheta.color = _derrota ? new Color(0.16f, 0, 0.08f, 0.85f) : new Color(0.8f, 0, 0, _dano);
            Numeros(dt);
            _fpsAcum += Time.unscaledDeltaTime;
            _fpsQuadros++;
            if (_fpsAcum > 0.5f) { _fps = _fpsQuadros / _fpsAcum; _fpsAcum = 0; _fpsQuadros = 0; }
            _desempenho.enabled = desempenhoVisivel;
            if (desempenhoVisivel) _desempenho.text = $"{_fps:0} fps · {Screen.width}×{Screen.height}";
        }

        public void MostrarMagia(Magia s, int i)
        {
            _nomeMagia.text = s.nome;
            var o = _nomeMagia.GetComponent<Outline>();
            o.effectColor = new Color(s.cor.r, s.cor.g, s.cor.b, 0.8f);
            _nomeT = 0.7f;
            _slots[i].rt.localScale = Vector3.one * 1.25f;
        }

        public void Anunciar(string sub, string titulo, float segundos)
        {
            _faixaSub.text = sub;
            _faixa.text = titulo;
            _faixaT = segundos;
        }

        public void Ferido() => _dano = 1;

        public void Derrota(bool on)
        {
            _derrota = on;
            if (on)
            {
                _faixaSub.text = "Você foi derrotado";
                _faixa.text = "Retornando à praça…";
                _faixaGrupo.alpha = 1;
            }
            else _faixaGrupo.alpha = 0;
        }

        // ------------------------------------------------------------------ números de dano
        public void MostrarNumero(Vector3 pos, string texto, Color cor, bool critico = false)
        {
            var t = Rotulo(transform, texto, _cinzel, critico ? 34 : 26, cor, TextAnchor.MiddleCenter);
            t.rectTransform.sizeDelta = new Vector2(160, 40);
            Contorno(t.gameObject, new Color(0.06f, 0.03f, 0.1f, 0.9f));
            t.transform.SetSiblingIndex(1);
            _numeros.Add(new Numero { t = t, pos = pos + new Vector3(UnityEngine.Random.Range(-0.3f, 0.3f), 0, UnityEngine.Random.Range(-0.3f, 0.3f)), vida = critico ? 1.2f : 0.9f });
        }

        void Numeros(float dt)
        {
            var canvas = GetComponent<RectTransform>();
            for (int k = _numeros.Count - 1; k >= 0; k--)
            {
                var n = _numeros[k];
                n.idade += dt;
                float a = n.idade / n.vida;
                if (a >= 1 || _cam == null) { Destroy(n.t.gameObject); _numeros.RemoveAt(k); continue; }
                var sp = _cam.WorldToScreenPoint(n.pos + Vector3.up * (a * 1.2f));
                if (sp.z < 0) { n.t.enabled = false; continue; }
                n.t.enabled = true;
                RectTransformUtility.ScreenPointToLocalPointInRectangle(canvas, sp, null, out var local);
                n.t.rectTransform.anchorMin = n.t.rectTransform.anchorMax = new Vector2(0.5f, 0.5f);
                n.t.rectTransform.anchoredPosition = local;
                float s = a < 0.15f ? Mathf.Lerp(0.6f, 1.15f, a / 0.15f) : Mathf.Lerp(1.15f, 1f, (a - 0.15f) * 3);
                n.t.rectTransform.localScale = Vector3.one * s;
                var c = n.t.color;
                c.a = a < 0.7f ? 1 : 1 - (a - 0.7f) / 0.3f;
                n.t.color = c;
            }
        }
    }
}
