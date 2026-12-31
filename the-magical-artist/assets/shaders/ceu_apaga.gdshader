shader_type spatial;
render_mode unshaded, shadows_disabled, cull_disabled, fog_disabled;
// O céu do fim do mundo 2: noite com um resto de ouro no horizonte. `apaga` passa a borracha nas estrelas, da esquerda para a direita.
uniform sampler2D tinta : filter_linear_mipmap, repeat_enable;
uniform float apaga = 0.0;
uniform float aurora = 0.0;
uniform float vulto = 0.0;                                 // a claridade atrás do vulto
float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float estrelas(vec2 uv, float n, float raro) {
	vec2 g = uv * n, c = floor(g), f = fract(g) - 0.5; float a = acaso(c); if (a < raro) return 0.0;
	vec2 d = f - (vec2(acaso(c + 3.1), acaso(c + 7.7)) - 0.5) * 0.7; float r = length(d), b = 0.6 + 0.4 * sin(TIME * (1.0 + 3.0 * a) + a * 40.0);
	return b * (smoothstep(0.09, 0.0, r) + 0.35 * smoothstep(0.30, 0.0, r) * smoothstep(0.03, 0.0, min(abs(d.x), abs(d.y))));
}
void fragment() {
	vec2 u = UV; float h = 1.0 - u.y;                       // 0 no horizonte
	vec3 c = mix(vec3(0.30, 0.14, 0.46), vec3(0.040, 0.050, 0.190), smoothstep(0.04, 0.62, h)); c = mix(vec3(0.95, 0.52, 0.20), c, smoothstep(-0.02, 0.17, h));
	float n = texture(tinta, u * vec2(1.6, 0.9) + vec2(TIME * 0.002, 0.0)).r * 0.6 + texture(tinta, u * vec2(3.4, 2.2) - vec2(TIME * 0.003, 0.0)).r * 0.4;
	float nuvem = smoothstep(0.50, 0.68, n) * smoothstep(0.02, 0.2, h); c = mix(c, vec3(0.13, 0.09, 0.30), nuvem * 0.55); c += vec3(0.55, 0.28, 0.12) * nuvem * smoothstep(0.34, 0.05, h) * 0.35;
	float ap = smoothstep(-0.10, 0.03, apaga * 1.3 - u.x + (n - 0.5) * 0.35 + sin(u.y * 40.0) * 0.012), fio = ap * (1.0 - smoothstep(0.03, 0.16, apaga * 1.3 - u.x + (n - 0.5) * 0.35));
	vec2 e = u * vec2(3.4, 1.0); float s = estrelas(e, 26.0, 0.72) + estrelas(e + 4.0, 13.0, 0.80) * 1.4; c += vec3(0.80, 0.90, 1.0) * s * smoothstep(0.12, 0.35, h) * (1.0 - nuvem * 0.7) * (1.0 - ap);
	c = mix(c, c * vec3(0.70, 0.52, 0.78), ap * smoothstep(0.05, 0.3, h) * 0.85) + vec3(0.42, 0.22, 0.70) * fio * step(0.001, apaga) * smoothstep(0.1, 0.3, h) * 0.45;
	vec2 q = (vec2(u.x - 0.5, h - 0.30) + (n - 0.5) * 0.05) * vec2(3.36, 1.0); float r = length(q * vec2(0.85, 1.0)); c += vulto * (vec3(0.58, 0.26, 0.74) * exp(-r * r * 9.0) * 0.85 + vec3(1.0, 0.55, 0.30) * exp(-r * r * 34.0) * 0.40 + vec3(0.45, 0.22, 0.70) * exp(-pow((r - 0.46) / 0.05, 2.0)) * 0.22 * n);
	ALBEDO = mix(c, mix(vec3(1.0, 0.80, 0.48), vec3(0.50, 0.66, 0.92), smoothstep(0.0, 0.6, h)), aurora);
}
