// Terreno pintado a partir das máscaras do mapa (uma célula = um texel).
// mask_a: R água, G abismo, B rocha, A caminho. mask_b: R gelo, G relva.
// As bordas são deformadas por ruído para não parecerem quadradas; rochas e abismos ganham face vertical (2,5D).
shader_type canvas_item;

uniform sampler2D mask_a : filter_linear;
uniform sampler2D mask_b : filter_linear;
uniform vec2 cells = vec2(64.0, 62.0);
uniform vec3 snow_a = vec3(0.86, 0.91, 0.97);
uniform vec3 snow_b = vec3(0.97, 0.99, 1.0);
uniform vec3 grass_c = vec3(0.56, 0.72, 0.55);
uniform vec3 path_c = vec3(0.78, 0.69, 0.55);
uniform vec3 ice_c = vec3(0.66, 0.86, 0.97);
uniform vec3 water_a = vec3(0.10, 0.33, 0.60);
uniform vec3 water_b = vec3(0.24, 0.58, 0.84);
uniform vec3 rock_top = vec3(0.80, 0.84, 0.91);
uniform vec3 rock_face = vec3(0.36, 0.38, 0.47);
uniform vec3 void_c = vec3(0.03, 0.05, 0.12);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	for (int k = 0; k < 4; k++) { v += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; }
	return v;
}
float edge(float m, float n) { return smoothstep(0.42, 0.58, m + (n - 0.5) * 0.22); }

void fragment() {
	vec2 cp = UV * cells;
	float n = fbm(cp * 0.8);
	vec2 wob = vec2(fbm(cp * 1.6 + 3.1), fbm(cp * 1.6 + 7.7)) - 0.5;
	vec2 uv = UV + wob * 0.5 / cells;
	vec2 cell_y = vec2(0.0, 1.0 / cells.y);
	vec4 A = texture(mask_a, uv);
	vec4 B = texture(mask_b, uv);
	float water = edge(A.r, n), chasm = edge(A.g, 0.5), rock = edge(A.b, 0.5);
	float path = edge(A.a, n), ice = edge(B.r, n), grass = edge(B.g, n);

	// Chão de neve com brilho
	vec3 col = mix(snow_a, snow_b, smoothstep(0.25, 0.8, n));
	col += step(0.985, hash(floor(cp * 9.0))) * 0.25;
	col = mix(col, grass_c * (0.85 + 0.3 * fbm(cp * 3.0)), grass);
	col = mix(col, path_c * (0.88 + 0.24 * fbm(cp * 4.0)), path * 0.92);
	float streak = smoothstep(0.6, 0.9, noise(vec2(cp.x * 1.2 + cp.y * 0.6, cp.y * 5.0)));
	col = mix(col, ice_c + streak * 0.15, ice);

	// Sombra no chão ao sul das rochas
	float rock_above = edge(texture(mask_a, uv - cell_y * 0.7).b, 0.5);
	col *= 1.0 - 0.28 * rock_above * (1.0 - rock);

	// Água animada com espuma na margem
	float w = fbm(cp * 1.1 + vec2(TIME * 0.12, TIME * 0.07));
	vec3 wc = mix(water_a, water_b, w);
	wc += smoothstep(0.62, 0.75, fbm(cp * 3.0 - TIME * 0.2)) * 0.12;
	float foam = smoothstep(0.30, 0.48, A.r) * (1.0 - smoothstep(0.52, 0.66, A.r));
	col = mix(col, wc, water);
	col = mix(col, vec3(0.93, 0.97, 1.0), foam * 0.8);

	// Abismo: fundo escuro com névoa e paredão logo abaixo da borda
	float fog = fbm(cp * 0.7 + TIME * 0.05);
	vec3 vc = void_c + vec3(0.06, 0.09, 0.16) * fog;
	float ground_above = 1.0 - edge(texture(mask_a, uv - cell_y * 0.85).g, 0.5);
	float cliff = chasm * ground_above;
	vec3 face = rock_face * (0.7 + 0.35 * noise(vec2(cp.x * 6.0, cp.y * 0.8)));
	col = mix(col, mix(vc, face, cliff), chasm);

	// Rocha: topo nevado e face vertical na borda sul
	float open_below = 1.0 - edge(texture(mask_a, uv + cell_y * 0.55).b, 0.5);
	vec3 top = rock_top * (0.82 + 0.25 * fbm(cp * 2.5));
	vec3 rf = rock_face * (0.75 + 0.35 * noise(vec2(cp.x * 5.0, cp.y * 1.0)));
	col = mix(col, mix(top, rf, open_below), rock);
	COLOR = vec4(col, 1.0);
}
