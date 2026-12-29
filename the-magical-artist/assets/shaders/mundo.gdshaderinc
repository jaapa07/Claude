// O mundo pintado: vento, cor que volta, ar ao longe e sombra de cores frias.
// A luz com sombra soma em sRGB; por isso as misturas com emissão usam potência 2.2.
#include "res://assets/shaders/ink.gdshaderinc"
global uniform float vento;
global uniform vec4 nevoa;      // cor do ar ao longe (a = força)
global uniform vec4 nevoa_alc;                 // z onde começa, z onde termina, y do chão, altura da bruma
global uniform float penumbra;                 // 1 = o mundo escurece para a magia brilhar
global uniform vec4 sombra_cor;  // tom das sombras da região

vec3 balanca(vec3 w, float k) {
	float t = TIME * 1.5;
	float a = sin(t + w.x * 0.55 + w.z * 0.4) * 0.6 + sin(t * 2.3 + w.x * 1.7 + w.y) * 0.4;
	return w + vec3(a * 0.11 - 0.03, -abs(a) * 0.02, cos(t * 1.3 + w.x) * 0.05) * k * vento;
}

float ar(vec3 w) {
	float f = smoothstep(nevoa_alc.x, nevoa_alc.y, w.z);
	f = max(f, (1.0 - smoothstep(0.0, nevoa_alc.w, w.y - nevoa_alc.z)) * smoothstep(nevoa_alc.x * 0.45, nevoa_alc.x, w.z) * 0.6);
	return f * nevoa.a;
}
float escuro() { return 1.0 - penumbra * 0.52; }
