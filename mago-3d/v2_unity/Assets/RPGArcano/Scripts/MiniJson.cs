using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace RPGArcano
{
    /// <summary>Leitor de JSON mínimo: objetos viram Dictionary&lt;string, object&gt;, listas viram List&lt;object&gt;,
    /// números viram double, e ainda string, bool e null. Suficiente para mundo.json e o cabeçalho dos .glb.</summary>
    public static class MiniJson
    {
        public static object Ler(string texto)
        {
            int i = 0;
            object v = Valor(texto, ref i);
            return v;
        }

        static void Espacos(string s, ref int i)
        {
            while (i < s.Length && char.IsWhiteSpace(s[i])) i++;
        }

        static object Valor(string s, ref int i)
        {
            Espacos(s, ref i);
            char c = s[i];
            if (c == '{') return Objeto(s, ref i);
            if (c == '[') return Lista(s, ref i);
            if (c == '"') return Texto(s, ref i);
            if (s.Length >= i + 4 && string.CompareOrdinal(s, i, "true", 0, 4) == 0) { i += 4; return true; }
            if (s.Length >= i + 5 && string.CompareOrdinal(s, i, "false", 0, 5) == 0) { i += 5; return false; }
            if (s.Length >= i + 4 && string.CompareOrdinal(s, i, "null", 0, 4) == 0) { i += 4; return null; }
            return Numero(s, ref i);
        }

        static Dictionary<string, object> Objeto(string s, ref int i)
        {
            var d = new Dictionary<string, object>();
            i++;
            Espacos(s, ref i);
            if (s[i] == '}') { i++; return d; }
            while (true)
            {
                Espacos(s, ref i);
                string chave = Texto(s, ref i);
                Espacos(s, ref i);
                i++; // ':'
                d[chave] = Valor(s, ref i);
                Espacos(s, ref i);
                if (s[i] == ',') { i++; continue; }
                i++; // '}'
                return d;
            }
        }

        static List<object> Lista(string s, ref int i)
        {
            var l = new List<object>();
            i++;
            Espacos(s, ref i);
            if (s[i] == ']') { i++; return l; }
            while (true)
            {
                l.Add(Valor(s, ref i));
                Espacos(s, ref i);
                if (s[i] == ',') { i++; continue; }
                i++; // ']'
                return l;
            }
        }

        static string Texto(string s, ref int i)
        {
            var sb = new StringBuilder();
            i++;
            while (s[i] != '"')
            {
                char c = s[i++];
                if (c == '\\')
                {
                    char e = s[i++];
                    switch (e)
                    {
                        case 'n': sb.Append('\n'); break;
                        case 't': sb.Append('\t'); break;
                        case 'r': sb.Append('\r'); break;
                        case 'b': sb.Append('\b'); break;
                        case 'f': sb.Append('\f'); break;
                        case 'u': sb.Append((char)Convert.ToInt32(s.Substring(i, 4), 16)); i += 4; break;
                        default: sb.Append(e); break;
                    }
                }
                else sb.Append(c);
            }
            i++;
            return sb.ToString();
        }

        static double Numero(string s, ref int i)
        {
            int ini = i;
            while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
            return double.Parse(s.Substring(ini, i - ini), NumberStyles.Float, CultureInfo.InvariantCulture);
        }

        // ---- atalhos de leitura
        public static Dictionary<string, object> Obj(object o, string k) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true ? v as Dictionary<string, object> : null;
        public static List<object> Arr(object o, string k) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true ? v as List<object> : null;
        public static float F(object o, string k, float padrao = 0) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true && v is double d ? (float)d : padrao;
        public static int I(object o, string k, int padrao = -1) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true && v is double d ? (int)d : padrao;
        public static string S(object o, string k, string padrao = null) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true && v is string t ? t : padrao;
        public static bool B(object o, string k, bool padrao = false) => (o as Dictionary<string, object>)?.TryGetValue(k, out var v) == true && v is bool b ? b : padrao;
        public static bool Tem(object o, string k) => (o as Dictionary<string, object>)?.ContainsKey(k) == true;
        public static float[] Floats(object lista)
        {
            var l = lista as List<object>;
            if (l == null) return null;
            var r = new float[l.Count];
            for (int i = 0; i < l.Count; i++) r[i] = (float)(double)l[i];
            return r;
        }
    }
}
