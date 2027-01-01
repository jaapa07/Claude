// A cor do gelo: fundo azul de mar preso, claro no alto e nas quinas, com rachaduras finas. Opaco, para ser leve no celular. Pede ink.gdshaderinc antes.
vec3 cor_do_gelo(vec3 wp, vec3 no, float fr) {
	vec2 u = abs(no.y) > 0.62 ? wp.xz : (abs(no.x) > abs(no.z) ? wp.zy : wp.xy);
	float a = texture(ink_tex, u * 0.055 + 0.13).r, b = texture(ink_tex, u * vec2(0.16, 0.10) + a * 0.35).r, s = texture(ink_tex, u * 0.33).a;
	float alto = clamp(0.30 + wp.y * 0.050 + no.y * 0.22 + (a - 0.5) * 0.9, 0.0, 1.0);
	vec3 c = mix(vec3(0.085, 0.290, 0.560), vec3(0.330, 0.680, 0.880), smoothstep(0.05, 0.62, alto)); c = mix(c, vec3(0.800, 0.930, 0.985), smoothstep(0.58, 1.0, alto));
	float veio = 1.0 - smoothstep(0.0, 0.020, abs(fract(b * 3.0) - 0.5)); c = mix(c, vec3(0.93, 0.985, 1.0), veio * 0.62);      // rachaduras
	c = mix(c, vec3(0.90, 0.97, 1.0), smoothstep(0.62, 0.92, s) * 0.22);                       // bolhas e geada
	return mix(c, vec3(0.86, 0.96, 1.0), smoothstep(0.55, 0.95, fr) * 0.55);
}
