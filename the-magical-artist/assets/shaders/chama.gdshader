shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled, blend_mix;
// Uma chama pintada, sempre de frente para a câmera. `forca` 0 = brasa apagada, 1 = acesa.
#include "res://assets/shaders/ink.gdshaderinc"
uniform float forca = 1.0;
uniform vec3 fora : source_color = vec3(1.0, 0.36, 0.08);
uniform vec3 dentro : source_color = vec3(1.0, 0.93, 0.62);
uniform float some : hint_range(0.0, 1.0) = 0.0;
void vertex() {
	vec4 v = VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.0); v.xy += VERTEX.xy * vec2(length(MODEL_MATRIX[0].xyz), length(MODEL_MATRIX[1].xyz)); v.z += 0.06;
	POSITION = PROJECTION_MATRIX * v;
}
void fragment() {
	float y = 1.0 - UV.y, n = texture(ink_tex, vec2(UV.x * 0.35, UV.y * 0.30 + TIME * 0.42)).r - 0.5;
	float x = (UV.x - 0.5) * 2.0 + (n * 0.9 + 0.16 * sin(TIME * 6.0 + y * 5.0)) * y * y;
	float h = y / max(forca, 0.05), larg = 0.62 * sqrt(max(sin(3.14159 * pow(clamp(h, 0.0, 1.0), 0.62)), 0.0)) * (1.0 - 0.35 * h);
	float d = larg - abs(x);
	float a = smoothstep(0.0, 0.05, d) * step(h, 1.0) * smoothstep(some * 1.1, some * 1.1 + 0.08, 0.55 + n + 0.5 * step(some, 0.001));
	vec3 c = mix(fora, dentro, smoothstep(0.10, 0.26, d - 0.12 * h)); c = mix(vec3(0.20, 0.02, 0.10), c, smoothstep(0.03, 0.09, d));
	ALBEDO = c * 1.05; ALPHA = a * smoothstep(0.02, 0.12, forca);
}
