shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Pétalas (ou faíscas de tinta) ao vento, sempre em volta da câmera. INSTANCE_CUSTOM = sorteios.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 cor_a : source_color = vec3(1.0, 0.72, 0.82);
uniform vec3 cor_b : source_color = vec3(0.90, 0.36, 0.58);
uniform vec3 centro;
uniform vec3 caixa = vec3(34.0, 9.0, 14.0);
uniform float quantas = 1.0;
uniform float parado = -1.0;      // o instante parado: a neve fica onde está (scripts/world/still_time.gd)
varying vec2 v_u;
varying float v_t;
varying float v_a;
void vertex() {
	vec4 s = INSTANCE_CUSTOM;
	float t = (parado >= 0.0 ? parado : TIME) * (0.6 + s.w * 0.6);
	vec3 p = s.xyz * caixa + vec3(-t * 1.5, -t * 0.55, t * 0.12) + vec3(sin(t * 1.3 + s.w * 40.0) * 0.6, 0.0, cos(t * 0.9 + s.x * 30.0) * 0.4);
	p = mod(p - centro, caixa) - caixa * 0.5 + centro;
	float g = t * (2.0 + s.x * 3.0) + s.y * 20.0;
	vec3 e = vec3(cos(g), sin(g) * 0.7, sin(g) * 0.7), u = vec3(-sin(g * 0.7) * 0.6, cos(g * 0.7), 0.5);
	float z = 0.5 + s.w * 0.6; z *= step(s.z, quantas);
	v_u = UV * 2.0 - 1.0; v_t = 0.5 + 0.5 * sin(g);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(p + (e * VERTEX.x + u * VERTEX.y) * z, 1.0);
	v_a = s.y;
}
void fragment() {
	float r = length(v_u * vec2(1.0, 1.7 - 0.5 * v_u.x));
	if (r > 1.0) discard;
	ALBEDO = mix(cor_b, cor_a, v_t) * escuro();
}
