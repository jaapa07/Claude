shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// As folhas que alguém jogou fora e ainda estão caindo. INSTANCE_CUSTOM: fase, pressa, qual desenho, tamanho do vaivém.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform vec3 caixa = vec3(40.0, 13.0, 16.0);
uniform float queda = 1.0;          // negativo: é ele quem cai, mais depressa do que elas
varying vec3 v_wp;
varying float v_d;
void vertex() {
	vec4 q = INSTANCE_CUSTOM; float t = TIME * (0.30 + 0.35 * q.y) * queda + q.x * 40.0;
	vec3 o = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 cam = INV_VIEW_MATRIX[3].xyz;
	o.y = cam.y + mod(o.y - t - cam.y + caixa.y * 0.5, caixa.y) - caixa.y * 0.5; o.x = cam.x + mod(o.x - cam.x + caixa.x * 0.5, caixa.x) - caixa.x * 0.5 + 0.8 * q.w * sin(t * 1.3);
	float a = t * 0.9 + q.x * 6.0, b = sin(t * 1.1 + q.w * 6.0) * 1.1; vec3 v = VERTEX;
	v = vec3(v.x, v.y * cos(b) , v.y * sin(b)); v = vec3(v.x * cos(a) - v.z * sin(a), v.y, v.x * sin(a) + v.z * cos(a));
	v_wp = o + v * (0.5 + 0.3 * q.w); v_d = step(0.5, q.z); POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(v_wp, 1.0);
}
void fragment() {
	vec4 t = texture(tex, (vec2(2.0 + v_d, 1.0) + UV) * vec2(0.25, 0.5)); if (t.a < 0.5) discard;
	float lz = luz_da_noite(v_wp); ALBEDO = mix(vec3(0.10, 0.22, 0.34) * lum(t.rgb) * 1.5 + vec3(0.0, 0.01, 0.03), t.rgb, lz) * mix(1.0, 0.45, ar(v_wp)) * escuro();
}
