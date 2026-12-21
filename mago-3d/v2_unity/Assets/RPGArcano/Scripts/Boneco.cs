using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace RPGArcano
{
    /// <summary>Boneco de treino: balança como mola quando atingido e pisca ao receber dano.</summary>
    public class Boneco : MonoBehaviour
    {
        Transform _modelo;
        List<Material> _mats;
        Vector2 _incl, _vel; // inclinação no plano XZ do mundo (Unity)
        float _brilho;
        static byte[] _dados;

        public void Iniciar()
        {
            if (_dados == null) _dados = File.ReadAllBytes(Path.Combine(Materiais.Pasta, "mundo", "boneco_treino.glb"));
            // cada boneco carrega a própria cópia: materiais exclusivos para piscar sozinho
            var mod = Glb.Carregar(_dados, "BonecoModelo", (g, cv) => Materiais.DeGlb(g, cv, true));
            _modelo = mod.raiz.transform;
            _modelo.SetParent(transform, false);
            _mats = Materiais.Toons(mod.raiz, false);
        }

        public void Acertar(Vector3 dir, float forca)
        {
            _brilho = 1;
            var d = new Vector2(dir.x, dir.z);
            if (d.sqrMagnitude > 0.0001f) _vel += d.normalized * forca;
        }

        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            _vel += (-40f * _incl - 5f * _vel) * dt;
            _incl += _vel * dt * 0.25f;
            // o topo do boneco tomba na direção do golpe
            var topo = new Vector3(Mathf.Clamp(_incl.x, -0.5f, 0.5f), 1, Mathf.Clamp(_incl.y, -0.5f, 0.5f));
            _modelo.rotation = Quaternion.FromToRotation(Vector3.up, topo.normalized) * transform.rotation;
            if (_brilho > 0)
            {
                _brilho = Mathf.Max(0, _brilho - dt * 4);
                var c = new Color(_brilho, _brilho * 0.9f, _brilho * 0.8f);
                foreach (var m in _mats) m.SetColor("_Realce", c);
            }
        }
    }
}
