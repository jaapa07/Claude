// Terreno pintado a partir das máscaras do mapa + texturas de assets/terreno (feitas por tools/make_texturas.py).
// mask_a: R água, G abismo, B rocha, A caminho. mask_b: R gelo, G relva.
// As bordas são onduladas por ruído; rochas e abismos ganham paredão vertical (2,5D). A luz vem do alto à esquerda.
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D mask_a : filter_linear, repeat_disable;
uniform sampler2D mask_b : filter_linear, repeat_disable;
uniform sampler2D t_neve : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_calcada : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_relva : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_gelo : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_paredao : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_caustica : filter_linear_mipmap, repeat_enable;
uniform sampler2D t_ruido : filter_linear_mipmap, repeat_enable;
uniform vec2 cells = vec2(64.0, 62.0);
uniform vec3 water_shallow = vec3(0.36, 0.78, 0.88);
uniform vec3 water_deep = vec3(0.06, 0.27, 0.55);
uniform vec3 void_c = vec3(0.05, 0.07, 0.19);
uniform vec3 void_glow = vec3(0.20, 0.42, 0.78);
uniform vec3 sun = vec3(1.04, 1.0, 0.95);
uniform vec3 shade = vec3(0.62, 0.72, 0.93);

float cut(float m, float w) { return smoothstep(0.5 - w, 0.5 + w, m); }

void fragment() {
	vec2 cp = UV * cells;
	vec2 tuv = cp * 48.0 / 512.0;
	vec3 n1 = texture(t_ruido, tuv * 0.31).rgb;
	vec3 n2 = texture(t_ruido, tuv * 1.3 + 0.37).rgb;
	vec2 wob = (n2.rg - 0.5) * 1.1 + (vec2(n2.b, n1.b) - 0.5) * 0.35;
	vec2 uv = UV + wob * 0.62 / cells;
	vec2 dy = vec2(0.0, 1.0 / cells.y);
	vec4 A = texture(mask_a, uv);
	vec4 B = texture(mask_b, uv);
	float fine = (n2.b - 0.5) * 0.35;

	// Neve com variação larga de tom
	vec3 col = texture(t_neve, tuv).rgb;
	col = mix(col, texture(t_neve, tuv * 0.43 + 0.2).rgb, 0.45);
	col *= mix(vec3(0.90, 0.94, 1.0), vec3(1.02, 1.01, 0.99), smoothstep(0.3, 0.7, n1.r));

	// Relva: borda mais escura, como um degrau sob a neve
	float gm = B.g + fine;
	vec3 gr = texture(t_relva, tuv).rgb * mix(0.86, 1.12, n1.g);
	gr *= mix(0.62, 1.0, smoothstep(0.5, 0.72, gm));
	col = mix(col, gr, cut(gm, 0.035));

	// Calçada com neve nas beiradas
	float pm = A.a + fine * 0.9;
	vec3 pv = texture(t_calcada, tuv * 1.75).rgb * mix(0.9, 1.08, n1.g);
	pv *= mix(0.66, 1.0, smoothstep(0.46, 0.66, pm));
	col = mix(col, pv, cut(pm, 0.05) * smoothstep(0.30, 0.42, pm + (n2.g - 0.5) * 0.5));

	// Gelo liso com reflexo
	float im = B.r + fine * 0.5;
	vec3 ic = texture(t_gelo, tuv).rgb;
	ic = mix(ic * vec3(0.80, 0.90, 1.0), ic, smoothstep(0.5, 0.8, im));
	float rim = smoothstep(0.42, 0.52, im) * (1.0 - smoothstep(0.54, 0.64, im));
	col = mix(col, ic, cut(im, 0.03));
	col = mix(col, vec3(1.0), rim * 0.55);

	// Oclusão perto das rochas e sombra projetada para baixo e para a direita
	float rock = cut(A.b, 0.03);
	float sh = texture(mask_a, uv - vec2(0.55 / cells.x, 0.75 / cells.y)).b;
	float sh2 = texture(mask_a, uv - dy * 0.35).b;
	col *= mix(vec3(1.0), shade, max(smoothstep(0.30, 0.62, sh) * 0.75, smoothstep(0.15, 0.55, sh2) * 0.55));

	// Água: rasa na margem, funda no meio, duas teias de luz que se cruzam
	float wm = A.r + fine * 0.35;
	float depth = smoothstep(0.5, 1.0, A.r);
	vec2 flow = vec2(TIME * 0.018, TIME * 0.006);
	float c1 = texture(t_caustica, tuv * 0.9 + flow + wob * 0.05).r;
	float c2 = texture(t_caustica, tuv * 0.62 - flow * 0.8 + n1.rg * 0.12).r;
	vec3 wc = mix(water_shallow, water_deep, depth * (0.75 + 0.35 * n1.r));
	wc += (min(c1, c2) * 1.1 + c1 * 0.10) * vec3(0.55, 0.85, 0.95) * mix(1.0, 0.65, depth);
	float bank = 1.0 - cut(texture(mask_a, uv - dy * 0.42).r, 0.06);
	wc = mix(wc, wc * vec3(0.38, 0.48, 0.66), bank * 0.85);
	float wave = 0.03 * sin(TIME * 1.6 + n2.r * 14.0);
	float foam = smoothstep(0.47, 0.52, wm) * (1.0 - smoothstep(0.55 + wave, 0.63 + wave, wm));
	col = mix(col, wc, cut(wm, 0.025));
	col = mix(col, vec3(0.94, 0.98, 1.0), foam * 0.9);

	// Abismo: paredão sob a borda norte, névoa azul no fundo
	float ch = cut(A.g, 0.025);
	float g1 = texture(mask_a, uv - dy * 0.45).g;
	float g2 = texture(mask_a, uv - dy * 1.0).g;
	float g3 = texture(mask_a, uv - dy * 1.6).g;
	float drop = (smoothstep(0.3, 0.7, g1) + smoothstep(0.3, 0.7, g2) + smoothstep(0.3, 0.7, g3)) / 3.0;
	vec3 wall = texture(t_paredao, tuv * vec2(1.25, 0.95)).rgb;
	float fog = texture(t_ruido, tuv * 0.5 + vec2(TIME * 0.012, 0.0)).g * texture(t_ruido, tuv * 0.8 - vec2(TIME * 0.009, 0.1)).r;
	vec3 vc = mix(void_c, void_glow, smoothstep(0.16, 0.5, fog) * 0.75);
	vec3 cface = mix(wall * 0.95, vc, smoothstep(0.15, 0.98, drop));
	cface = mix(cface, vec3(0.93, 0.97, 1.0), (1.0 - smoothstep(0.5, 0.60, A.g + (n2.b - 0.5) * 0.2)) * step(drop, 0.5));
	col = mix(col, cface, ch);

	// Rocha: platô nevado em cima e paredão na face sul
	float b1 = texture(mask_a, uv + dy * 0.45).b;
	float b2 = texture(mask_a, uv + dy * 0.95).b;
	float b3 = texture(mask_a, uv + dy * 1.4).b;
	float face = 1.0 - smoothstep(0.42, 0.52, min(min(b1, b2), b3));
	float low = (smoothstep(0.3, 0.7, b1) + smoothstep(0.3, 0.7, b2) + smoothstep(0.3, 0.7, b3)) / 3.0;
	vec3 top = texture(t_neve, tuv * 0.8 + 0.31).rgb * vec3(0.80, 0.86, 0.97) * mix(0.90, 1.06, n1.r);
	float lip = 1.0 - smoothstep(0.42, 0.50, abs(min(min(b1, b2), b3) - 0.52) * 3.0 + 0.2);
	top = mix(top, vec3(0.98, 0.99, 1.0), max(lip, 1.0 - smoothstep(0.52, 0.66, A.b)) * 0.8);
	vec3 rf = wall * mix(0.62, 1.22, low);
	rf = mix(rf, vec3(0.86, 0.92, 1.0), smoothstep(0.55, 0.66, n2.g + (1.0 - low) * 0.12) * 0.55);
	col = mix(col, mix(top, rf, face), rock);

	// Nuvens passando devagar + luz do amanhecer
	float cloud = texture(t_ruido, tuv * 0.17 + vec2(TIME * 0.004, TIME * 0.0016)).r;
	col *= mix(vec3(0.84, 0.89, 0.99), sun, smoothstep(0.36, 0.58, cloud));
	COLOR = vec4(col, 1.0);
}
