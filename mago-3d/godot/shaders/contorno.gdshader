// Contorno por casca invertida (usar como next_pass do material toon). Espessura em metros.
shader_type spatial;
render_mode unshaded, cull_front, depth_draw_opaque;

uniform vec4 cor_contorno : source_color = vec4(0.08, 0.06, 0.12, 1.0);
uniform float espessura : hint_range(0.0, 0.1) = 0.022;

void vertex() {
	VERTEX += NORMAL * espessura;
}

void fragment() {
	ALBEDO = cor_contorno.rgb;
}
