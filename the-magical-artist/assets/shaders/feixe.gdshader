shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_add, shadows_disabled;
// Feixe de luz de tinta: sai estreito de um ponto e se abre até onde olha. UV.y = 0 na origem, 1 na ponta; UV.x = -1..1 na largura.
#include "res://assets/shaders/ink.gdshaderinc"

uniform vec4 cor : source_color = vec4(0.30, 0.66, 1.0, 1.0);
uniform float forca = 1.0;

void fragment() {
	float x = UV.x / max(UV2.x, 0.001), lado = smoothstep(1.0, 0.35, abs(x));
	float p = texture(ink_tex, vec2(x * 0.25 + TIME * 0.05, UV.y * 0.5 - TIME * 0.35)).r;
	float a = lado * (0.30 + 0.55 * p) * smoothstep(0.0, 0.06, UV.y) * smoothstep(1.0, 0.72, UV.y);
	ALBEDO = cor.rgb * a * forca;
}
