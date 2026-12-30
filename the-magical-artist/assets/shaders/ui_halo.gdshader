shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never, blend_add;
// Luz redonda e macia, com raios largos que giram devagar.
uniform vec4 cor : source_color = vec4(1.0, 0.72, 0.25, 1.0);
uniform float forca = 0.0;
void fragment() {
	vec2 q = UV * 2.0 - 1.0; float r = length(q); float a = atan(q.y, q.x); float raio = 0.72 + 0.28 * sin(a * 7.0 + TIME * 0.35) * sin(a * 3.0 - TIME * 0.22);
	float l = pow(max(1.0 - r, 0.0), 2.2) * raio; if (l < 0.004) discard;
	ALBEDO = cor.rgb * l * forca; ALPHA = 1.0;
}
