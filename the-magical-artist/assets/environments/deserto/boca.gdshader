shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// A boca aberta na areia: água de tinta que respira, com a beirada de nanquim.
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p) + 0.10 * (texture(ink_tex, p * 0.35 + 0.2).r - 0.5) + 0.02 * sin(TIME * 2.0);
	float a = texture(ink_tex, p * 0.30 + TIME * 0.03).r, b = texture(ink_tex, p * 0.34 - TIME * 0.026).r; vec3 c = mix(vec3(0.03, 0.10, 0.42), vec3(0.16, 0.62, 0.92), smoothstep(0.1, 0.9, r)); c += vec3(0.5, 0.8, 0.9) * smoothstep(0.06, 0.0, abs(a - b)) * 0.7;
	c += vec3(0.4, 0.8, 1.0) * smoothstep(0.05, 0.0, abs(fract(r * 2.0 - TIME * 0.35) - 0.5) - 0.02) * 0.25; c = mix(c, vec3(0.04, 0.04, 0.16), smoothstep(0.84, 0.88, r));
	ALBEDO = pow(c, vec3(2.2)); ALPHA = 1.0 - smoothstep(0.92, 0.96, r);
}
