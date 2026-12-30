shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Lanternas da festa em cartões que olham para a câmera (scripts/world/fest_lights.gd). INSTANCE_CUSTOM: x = sorteio, y = rosto, z = par ou ímpar.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 cor_a = vec3(1.0, 0.36, 0.08);     // já em linear
uniform vec3 cor_b = vec3(1.0, 0.36, 0.08);
uniform float forca = 1.0;
uniform float pulso = 0.0;                      // a batida do tambor
uniform float sorri = 0.0;                      // 1 = todas mostram o rosto
varying vec2 v_u;
varying vec3 v_k;
varying vec3 v_wp;
void vertex() {
	vec3 c = MODEL_MATRIX[3].xyz; float r = length(MODEL_MATRIX[0].xyz) * (1.0 + 0.10 * pulso);
	float a = (sin(TIME * 1.1 + INSTANCE_CUSTOM.x * 30.0) * 0.07 + sin(TIME * 2.3 + INSTANCE_CUSTOM.x * 11.0) * 0.03) * vento + pulso * 0.10 * (INSTANCE_CUSTOM.z > 0.5 ? 1.0 : -1.0);
	vec2 q = vec2(VERTEX.x * 2.5, VERTEX.y * 4.6 - 0.45); v_u = q; v_k = INSTANCE_CUSTOM.xyz;
	q -= vec2(0.0, 1.9); q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)) + vec2(0.0, 1.9);      // balança presa pelo alto
	vec3 d = MAIN_CAM_INV_VIEW_MATRIX[0].xyz; v_wp = c + normalize(vec3(d.x, 0.0, d.z)) * q.x * r + vec3(0.0, q.y * r, 0.0);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(v_wp, 1.0);
}
void fragment() {
	vec2 u = v_u; float e = fwidth(u.y) * 0.8;
	float larg = pow(max(1.0 - pow(abs(u.y) / 1.24, 2.6), 0.0), 0.42) * 1.0, d = abs(u.x) - larg;                      // o papel
	bool papel = abs(u.y) < 1.14 && d < 0.0, tampa = abs(abs(u.y) - 1.20) < 0.11 && abs(u.x) < 0.60, corda = u.y > 1.2 && abs(u.x) < 0.045 + e * 0.5 && u.y < 1.86, borla = u.y < -1.25 && u.y > -2.3 && abs(u.x) < mix(0.05, 0.22, smoothstep(-1.5, -2.3, u.y)) + e * 0.3;
	if (!papel && !tampa && !corda && !borla) discard;
	vec3 cor = v_k.z > 0.5 ? cor_b : cor_a, claro = mix(cor, vec3(1.0, 0.94, 0.80), 0.62), c;
	float f = forca * (0.90 + 0.10 * sin(TIME * 3.1 + v_k.x * 40.0)) * (1.0 + 0.55 * pulso);
	if (papel) {
		float x = u.x / max(larg, 0.05), g = 1.0 - smoothstep(0.0, 1.05, length(vec2(x * 0.92, (u.y + 0.18) * 0.78)));
		float gomo = u.y * 6.4 + x * x * 0.55 * sign(u.y) * abs(u.y), n = abs(fract(gomo) - 0.5) * 2.0;
		vec3 acesa = mix(cor * 0.62, claro * 1.12, g) * mix(0.72, 1.0, smoothstep(0.02, 0.22, n)), apagada = vec3(0.34, 0.31, 0.38) * mix(0.55, 1.0, sqrt(1.0 - x * x)) * mix(0.7, 1.0, smoothstep(0.02, 0.22, n));
		c = mix(apagada * (0.4 + cor * 0.6), acesa * max(f, 0.6), clamp(f * 1.4, 0.0, 1.0));
		float ro = max(v_k.y * 0.85, sorri);                                                                                // o rosto pintado no papel
		if (ro > 0.01) {
			vec2 q = vec2(abs(u.x), u.y); float olho = abs(length((q - vec2(0.40, 0.12)) * vec2(1.0, 1.25)) - 0.19), boca = abs(length((u - vec2(0.0, 0.16)) * vec2(0.92, 1.0)) - mix(0.50, 0.64, sorri));
			float t = max((1.0 - smoothstep(0.045, 0.075 + e, olho)) * step(0.12, u.y), (1.0 - smoothstep(0.05, 0.085 + e, boca)) * step(u.y, 0.0 - 0.02));
			c = mix(c, vec3(0.10, 0.012, 0.03), t * ro);
		}
		c = mix(c, vec3(0.05, 0.02, 0.06), smoothstep(-0.085 - e, -0.03, d));
	} else c = borla ? mix(cor * 0.5, vec3(0.25, 0.02, 0.03), 0.6) : vec3(0.035, 0.022, 0.05);
	float bd, k = cor_do_mundo(v_wp, bd), ne = ar(v_wp) * 0.7;
	c = mix(PAPEL * (papel ? 0.95 : 0.55), c, k);
	ALBEDO = pow(pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)) * (1.0 - ne) + pow(nevoa.rgb, vec3(1.0 / 2.2)) * ne, vec3(2.2)) * pow(escuro(), 1.2);
}
