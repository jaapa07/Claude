shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// O relógio de tinta aos pés dele enquanto o tempo está parado: um anel azul que se apaga.
uniform float resta = 1.0;
void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p), a = fract(atan(p.x, -p.y) / 6.2831853 + 1.0);
	float w = 0.02 * sin(a * 43.0) + 0.012 * sin(a * 97.0), anel = smoothstep(0.66 + w, 0.69 + w, r) * smoothstep(0.90 + w, 0.86 + w, r), cheio = step(a, resta);
	float fio = smoothstep(0.765, 0.775, r) * smoothstep(0.795, 0.785, r);
	ALBEDO = mix(vec3(0.05, 0.14, 0.95), vec3(0.95, 0.12, 0.30), smoothstep(0.34, 0.16, resta)); ALPHA = max(anel * cheio, fio * 0.5);
}
