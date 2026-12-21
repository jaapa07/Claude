// O rasgo do Véu: elipse irregular com um redemoinho por dentro e a borda acesa.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
uniform vec4 cor_a : source_color = vec4(1.0, 0.22, 0.5, 1.0);
uniform vec4 cor_b : source_color = vec4(0.36, 0.12, 0.72, 1.0);

void fragment() {
	vec2 p = (UV - 0.5) * 2.0;
	float a = atan(p.y, p.x);
	float r = length(p);
	float borda = 0.8 + 0.05 * sin(a * 7.0 + TIME * 1.3) + 0.04 * sin(a * 13.0 - TIME * 2.1);
	float k = r / borda;
	float esp = sin(a * 3.0 + 9.0 * r - TIME * 2.2) * 0.5 + 0.5;
	float esp2 = sin(a * 5.0 - 14.0 * r + TIME * 1.6) * 0.5 + 0.5;
	vec3 c = mix(vec3(0.03, 0.0, 0.08), cor_b.rgb, esp * smoothstep(0.1, 0.9, k));
	c = mix(c, cor_a.rgb, esp2 * esp * 0.8 * k);
	c += cor_a.rgb * pow(clamp(k, 0.0, 1.0), 6.0) * 1.6;
	ALBEDO = c;
	ALPHA = (1.0 - smoothstep(0.96, 1.12, k)) * 0.97;
}
