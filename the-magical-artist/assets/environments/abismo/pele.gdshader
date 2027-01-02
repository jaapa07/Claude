shader_type spatial;
render_mode unshaded, cull_back;
// Pele de lobo do {gunnar}, provisória: dois tons e pincelada. Quem está em cena se vê sempre.
#include "res://assets/shaders/mundo.gdshaderinc"
varying vec3 v_wp;
varying vec3 v_n;
varying vec3 v_o;
void vertex() { v_o = VERTEX; v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() {
	float l = dot(normalize(v_n), normalize(vec3(-0.45, 0.72, 0.53))) * 0.5 + 0.5, n = texture(ink_tex, v_o.xy * 3.0 + v_o.z).a; vec3 c = COLOR.rgb * mix(0.50, 1.0, smoothstep(0.44, 0.52, l + (n - 0.5) * 0.2));
	c *= 0.86 + 0.24 * n; ALBEDO = mix(c, c * vec3(0.52, 0.64, 1.0), noite * (1.0 - luz_da_noite(v_wp))) * escuro();
}
