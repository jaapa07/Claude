using UnityEngine;

namespace RPGArcano
{
    /// <summary>Câmera em terceira pessoa (mesma lógica das versões web/Godot): órbita ao arrastar o mouse, zoom na
    /// roda, Q/E giram, nunca entra no chão; antes de começar, gira devagar em frente ao mago (vitrine).</summary>
    public class CameraJogo : MonoBehaviour
    {
        public Mundo mundo;
        public Jogador alvo;
        public Camera cam;
        public float yaw;            // rumo para onde a câmera olha (rad, Unity)
        public float pitch = 0.2f;
        public float dist = 6.4f;
        public bool vitrine = true;
        public float tremor;
        float _cy, _cd = 3.2f, _cp = 0.05f, _lado, _t;
        Vector3 _tx;

        public void Iniciar(Camera c, Vector3 pos, float yawJogador)
        {
            cam = c;
            cam.fieldOfView = 55;
            cam.nearClipPlane = 0.1f;
            cam.farClipPlane = 900;
            _tx = pos + new Vector3(0, 1.12f, 0);
            _cy = yawJogador + Mathf.PI + 0.45f;
            yaw = _cy;
        }

        static float D(float a, float b, float taxa, float dt) => Mathf.Lerp(a, b, 1 - Mathf.Exp(-taxa * dt));

        void LateUpdate()
        {
            if (alvo == null || cam == null) return;
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            _t += dt;
            bool pv = vitrine;
            // vitrine: a câmera fica na frente do mago, olhando para o rosto
            if (pv) yaw = alvo.yaw + Mathf.PI + 0.45f + Mathf.Sin(_t * 0.3f) * 0.75f;
            _cy += Mathf.DeltaAngle(_cy * Mathf.Rad2Deg, yaw * Mathf.Rad2Deg) * Mathf.Deg2Rad * (1 - Mathf.Exp(-(pv ? 6f : 12f) * dt));
            _cd = D(_cd, pv ? 3.2f : dist, pv ? 6 : 3, dt);
            _cp = D(_cp, pv ? 0.05f : pitch, pv ? 6 : 3, dt);
            _lado = D(_lado, pv && cam.aspect > 1.15f ? 0.8f : 0f, 3, dt);
            var p = alvo.transform.position;
            _tx.x = D(_tx.x, p.x, 10, dt);
            _tx.y = D(_tx.y, p.y + (pv ? 1.12f : 1.45f), 5, dt);
            _tx.z = D(_tx.z, p.z, 10, dt);
            var frente = new Vector3(Mathf.Sin(_cy), 0, Mathf.Cos(_cy));
            var direita = new Vector3(Mathf.Cos(_cy), 0, -Mathf.Sin(_cy));
            // na vitrine, o alvo desliza para a esquerda: o mago aparece à direita do título
            var foco = new Vector3(_tx.x, _tx.y, _tx.z) - direita * _lado;
            float c = Mathf.Cos(_cp);
            var pos = foco - frente * (c * _cd) + Vector3.up * (Mathf.Sin(_cp) * _cd + (pv ? 0.1f : 0.4f));
            pos.y = Mathf.Max(pos.y, mundo.Altura(pos.x, pos.z) + 0.6f);
            tremor = Mathf.Max(0, tremor - dt * 1.5f);
            float sh = tremor * tremor * 0.5f;
            pos += new Vector3(Random.value - 0.5f, Random.value - 0.5f, Random.value - 0.5f) * sh;
            cam.transform.position = pos;
            cam.transform.LookAt(foco + Vector3.up * 0.1f);
            alvo.yawCamera = yaw;
        }

        public void Girar(float dx, float dy)
        {
            yaw += dx * 0.006f;
            pitch = Mathf.Clamp(pitch + dy * 0.004f, -0.15f, 1.1f);
        }

        public void Zoom(float sinal)
        {
            dist = Mathf.Clamp(dist * (1 + sinal * 0.1f), 3.5f, 16f);
        }
    }
}
