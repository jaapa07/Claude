shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// A água ao longe: um degradê, feixes que descem da superfície e duas serras de areia e coral em silhueta. Duas leituras de textura por ponto.
#include "res://assets/environments/mar/mar.gdshaderinc"
varying vec3 v_wp;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec3 cam = INV_VIEW_MATRIX[3].xyz, d = v_wp - cam; vec2 p = cam.xy + d.xy * (cam.z / -d.z); float f = clamp((topo - p.y) / fundo, 0.0, 1.0); vec3 c = agua(cam, v_wp);
	float x = p.x - cam.x * 0.72; float raio = smoothstep(0.52, 0.80, texture(ink_tex, vec2((x + (topo - p.y) * 0.34) * 0.034 + TIME * 0.0035, 0.23)).r) * (1.0 - smoothstep(0.15, 0.85, f));
	c += vec3(0.050, 0.240, 0.300) * raio;
	float serra = 0.80 - 0.10 * sin(x * 0.19 + 1.0) - 0.07 * sin(x * 0.43) - 0.22 * (texture(ink_tex, vec2(x * 0.017, 0.61)).r - 0.5); c = mix(c, mix(FUNDA, MEIA, 0.34), smoothstep(0.0, 0.012, f - serra) * 0.85);
	ALBEDO = c;
}
