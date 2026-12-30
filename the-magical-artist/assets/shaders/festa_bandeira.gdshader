shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Bandeirinhas de papel no cordão. INSTANCE_CUSTOM: x = sorteio, y = feitio (0 ponta, 1 reta com rosto, 2 rabo de andorinha). COLOR = cor do papel.
#include "res://assets/shaders/mundo.gdshaderinc"
varying vec2 v_u;
varying vec2 v_k;
varying vec3 v_wp;
varying float v_l;
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float b = 1.0 - UV.y; b = UV.y; float t = TIME * 2.2 + INSTANCE_CUSTOM.x * 25.0 - w.x * 0.8, s = (sin(t) * 0.6 + sin(t * 1.9) * 0.4) * vento;
	w += vec3(s * 0.10 - 0.05, abs(s) * 0.05, cos(t * 0.8) * 0.14) * b; v_l = 0.88 + 0.16 * s * b; v_u = UV; v_k = INSTANCE_CUSTOM.xy; v_wp = w;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	vec2 u = v_u; float x = abs(u.x - 0.5) * 2.0, lim = v_k.y < 0.5 ? 1.0 - u.y : (v_k.y < 1.5 ? 1.0 : 1.0 - max(u.y - 0.72, 0.0) * 0.0);
	if (x > lim) discard;
	if (v_k.y > 1.5 && u.y > 0.70 + x * 0.30) discard;
	float beira = v_k.y < 0.5 ? (lim - x) : min(1.0 - x, 1.0);
	vec3 c = COLOR.rgb * v_l * mix(0.80, 1.05, u.y); c = mix(c, c * 0.35, smoothstep(0.10, 0.03, min(beira, u.y + 0.02)));
	if (v_k.y > 0.5 && v_k.y < 1.5) { vec2 q = vec2(x * 0.5, u.y - 0.42); float r = max(1.0 - smoothstep(0.02, 0.05, abs(length((q - vec2(0.17, -0.04)) * vec2(1.0, 1.2)) - 0.08)), (1.0 - smoothstep(0.025, 0.055, abs(length(q) - 0.27))) * step(0.06, q.y)); c = mix(c, vec3(0.09, 0.012, 0.04), r * (q.y < 0.06 ? step(q.y, -0.03) : 1.0)); }
	float bd, k = cor_do_mundo(v_wp, bd), ne = ar(v_wp); c = mix(PAPEL * 0.9 * v_l, c * mix(vec3(1.0), sombra_cor.rgb, 0.25), k);
	c = pow(pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)) * (1.0 - ne) + pow(nevoa.rgb, vec3(1.0 / 2.2)) * ne, vec3(2.2));
	ALBEDO = noturno(c, v_wp, 1.0) * pow(escuro(), 2.2);
}
