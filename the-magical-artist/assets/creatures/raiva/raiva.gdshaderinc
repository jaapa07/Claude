// Corpo dos inimigos da tinta da raiva: nascer de uma pincelada, ser coberto de azul e escorrer. O corpo e o contorno usam as mesmas contas.
#include "res://assets/shaders/ink.gdshaderinc"
uniform float solto = 0.0;                                   // balanço dos fios, em metros
uniform vec3 pivo = vec3(0.0);                               // onde ele pisa
uniform float alto = 3.1;
uniform float ladeira = 0.0;                                 // quanto o chão sobe por metro em x
uniform float risca : hint_range(0.0, 1.0) = 1.0;            // quanto a pincelada já desenhou dele
uniform float volume : hint_range(0.0, 1.0) = 1.0;           // 0 = ainda é um risco chapado
uniform float azul : hint_range(0.0, 1.0) = 0.0;             // quanto o azul já subiu por ele
uniform float derrete : hint_range(0.0, 1.0) = 0.0;          // 1 = virou poça

vec3 no_mundo(vec3 w, float livre, float tempo, vec3 olha) {
	if (solto > 0.0) { vec3 q = w * 2.3; w += livre * solto * vec3(sin(tempo * 2.2 + q.y * 2.0 + q.z), 0.4 * sin(tempo * 1.8 + q.x * 2.2), cos(tempo * 2.0 + q.y * 1.7 + q.x)); }
	w -= olha * dot(w - pivo - vec3(0.0, alto * 0.45, 0.0), olha) * (1.0 - volume) * 0.97;
	if (derrete > 0.0) {
		float h = max(w.y - pivo.y - ladeira * (w.x - pivo.x), 0.0), n = textureLod(ink_tex, w.xz * 0.35 + 0.2, 0.0).r;
		float k = clamp(derrete * 1.45 - h / alto * 0.30 - (n - 0.5) * 0.35, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);
		w.y = pivo.y + h * (1.0 - k) + 0.02 + ladeira * (w.x - pivo.x) * (1.0 + 0.75 * k * derrete); w.xz = pivo.xz + (w.xz - pivo.xz) * (1.0 + 0.75 * k * derrete);
	}
	return w;
}
// Ordem em que o pincel pinta a figura: faixas largas de cima para baixo, indo e voltando.
float ordem(vec3 w, vec3 dir) {
	float x = clamp(dot(w - pivo, dir) / 2.6 + 0.5, 0.0, 1.0), b = (1.0 - (w.y - pivo.y) / alto) * 4.0 + 0.25 + (x - 0.5) * 0.35, i = floor(b);
	float f = mod(i, 2.0) < 0.5 ? x : 1.0 - x; return clamp((i + f) / 5.0, 0.0, 1.0) + (texture(ink_tex, vec2(w.x * 0.12, w.y * 2.6)).r - 0.5) * 0.10;
}
