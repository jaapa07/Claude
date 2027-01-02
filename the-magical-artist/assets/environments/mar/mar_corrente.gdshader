shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never;
// Corrente do mar grande: fios claros e fracos, que não escondem quem nada, e que correm no rumo dela.
uniform vec2 rumo = vec2(1.0, 0.0);
varying vec3 v_wp;
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 d = normalize(vec2(rumo.x, -rumo.y)); vec2 q = vec2(dot(v_wp.xy, d), dot(v_wp.xy, vec2(-d.y, d.x))); float f = texture(ink_tex, vec2(q.x * 0.045 - TIME * 0.14, q.y * 0.55)).r;
	vec2 u = min(UV, 1.0 - UV); ALBEDO = vec3(0.35, 0.72, 1.0); ALPHA = smoothstep(0.56, 0.74, f) * smoothstep(0.0, 0.18, min(u.x, u.y)) * 0.26;
}
