shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_add;
// Facho de luz que sai das páginas (e da coluna do golpe especial). UV.x em volta, UV.y da base (0) ao topo (1).
#include "res://assets/shaders/ink.gdshaderinc"

uniform float forca : hint_range(0.0, 2.0) = 1.0;
uniform float sobe : hint_range(0.0, 1.0) = 1.0;        // até onde a luz já subiu
uniform vec4 miolo : source_color = vec4(0.80, 0.95, 1.0, 1.0);
uniform vec4 beira : source_color = vec4(0.16, 0.42, 1.0, 1.0);
uniform float riscos = 5.0;
uniform float comprido = 0.22;
varying vec3 v_n; varying vec3 v_wp;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); }

void fragment() {
	vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp); vec3 h = normalize(vec3(vis.x, 0.0, vis.z)); float f = abs(dot(normalize(vec3(v_n.x, 0.0, v_n.z) + vec3(1e-4)), h));
	float a = texture(ink_tex, vec2(UV.x * riscos, UV.y * comprido - TIME * 0.55)).a; float b = texture(ink_tex, vec2(UV.x * riscos * 2.0 + 0.3, UV.y * comprido * 1.7 - TIME * 0.95)).a;
	float r = smoothstep(0.35, 0.95, a * 0.65 + b * 0.55); float alto = pow(1.0 - UV.y, 1.35) * (1.0 - smoothstep(sobe - 0.12, sobe + 0.02, UV.y));
	float l = pow(f, 1.6) * (0.28 + 0.95 * r) * alto * forca;
	ALBEDO = mix(beira.rgb, miolo.rgb, clamp(f * (0.35 + 0.8 * r), 0.0, 1.0)) * l; ALPHA = 1.0;
}
