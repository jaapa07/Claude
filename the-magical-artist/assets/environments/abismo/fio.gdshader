shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;
// O fio desenhado por {mapeiro}: um traço de tinta acesa, com as marquinhas de quem mede.
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
varying vec3 v_wp;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float n = texture(ink_tex, vec2(0.3, v_wp.y * 0.11)).r - 0.5, x = (UV.x - 0.5) + n * 0.16, k = smoothstep(0.13, 0.03, abs(x)), seca = texture(ink_tex, vec2(UV.x * 0.4, v_wp.y * 0.22 - TIME * 0.05)).a;
	float marca = smoothstep(0.06, 0.02, abs(fract(v_wp.y * 0.5) - 0.5)) * smoothstep(0.40, 0.34, abs(x));
	ALBEDO = vec3(0.16, 0.46, 1.0) * (k * (0.75 + 0.5 * seca) + marca * 0.8 + smoothstep(0.5, 0.0, abs(x)) * 0.16);
}
