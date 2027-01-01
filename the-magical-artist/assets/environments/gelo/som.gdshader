shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// O som desenhado: um círculo de pincel que cresce, com dois ecos por dentro. `u` = quanto já cresceu (0 a 1), `vida` = quanto ainda se vê.
uniform float u = 0.0;
uniform float vida = 1.0;
uniform vec3 cor : source_color = vec3(0.24, 0.50, 1.0);
uniform vec3 claro : source_color = vec3(0.88, 0.96, 1.0);
void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p), a = atan(p.y, p.x);
	float t = 0.020 * sin(a * 3.0 + 1.3) + 0.011 * sin(a * 7.0 - u * 9.0) + 0.006 * sin(a * 17.0 + u * 21.0);
	float R = u * 0.93, g = mix(0.075, 0.034, u) * (0.62 + 0.38 * sin(a * 2.0 + 0.8)) + 0.006;
	float d = abs(r - R - t * u), anel = 1.0 - smoothstep(g * 0.55, g, d), miolo = 1.0 - smoothstep(0.0, g * 0.42, d);
	float e1 = (1.0 - smoothstep(0.006, 0.018, abs(r - R * 0.80 - t * u * 0.8))) * 0.55, e2 = (1.0 - smoothstep(0.004, 0.013, abs(r - R * 0.62 - t * u * 0.6))) * 0.32;
	float luz = (1.0 - smoothstep(0.0, R + 0.001, r)) * 0.0 + smoothstep(R * 0.45, R, r) * step(r, R) * 0.13;
	ALBEDO = mix(cor, claro, miolo * 0.9 + (e1 + e2) * 0.5); ALPHA = clamp(max(anel, max(e1, e2)) + luz, 0.0, 1.0) * vida; if (ALPHA < 0.01) discard;
}
