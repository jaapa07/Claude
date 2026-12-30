shader_type canvas_item;
// Retrato de quem está preso do outro lado: uma alma quebrada, com as mesmas cores do corpo (quebra.gdshaderinc).
// estado 0 = silhueta em cacos, fendas violeta e vermelhas; 1 = cacos presos por linhas azuis de tinta, roupa apagada e rosto oco; 2 = a pessoa inteira. De 1 a 2 as fendas fecham em ouro.
uniform sampler2D ordem : filter_linear;
varying vec4 v_cor;                         // quanto a caixa de fala está aparecendo: sem isto o rosto ficava solto na tela depois que ela sumia
uniform float estado = 2.0;
uniform float cacos = 6.5;
uniform float semente = 0.0;               // cada pessoa quebra de um jeito
const vec3 ROXO = vec3(0.42, 0.12, 1.0);
const vec3 SANGUE = vec3(1.0, 0.06, 0.20);
const vec3 AZUL = vec3(0.10, 0.46, 1.0);
const vec3 OURO = vec3(1.0, 0.74, 0.28);

vec2 dado(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }

void vertex() { v_cor = COLOR; }

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (estado < 1.995) {
		float s = estado < 1.0 ? mix(1.0, 0.45, estado) : mix(0.45, 0.0, estado - 1.0), voz = clamp(estado, 0.0, 1.0), volta = clamp(estado - 1.0, 0.0, 1.0);
		vec2 g = UV * cacos + semente * vec2(7.31, 3.77), ip = floor(g), fp = fract(g), perto = vec2(0.0), id = vec2(0.0); float d1 = 9.0, fenda = 9.0;             // em que caco este ponto está, e a que distância da fenda
		for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), r = o + dado(ip + o) - fp; float d = dot(r, r); if (d < d1) { d1 = d; perto = r; id = ip + o; } }
		for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 o = vec2(float(x), float(y)), r = o + dado(ip + o) - fp, q = r - perto; if (dot(q, q) > 0.0001) fenda = min(fenda, dot(0.5 * (perto + r), normalize(q))); }
		vec2 sorte = dado(id + 11.0); float solto = step(0.80, sorte.x);
		vec2 uv = UV + (sorte.yx - 0.5) * s * (0.030 + solto * (0.055 + 0.012 * sin(TIME * 1.4 + sorte.y * 40.0))); c = texture(TEXTURE, uv);
		if (sorte.y > 0.93 && s > 0.5) c.a = 0.0;                                                                       // caco perdido
		vec3 b = vec3(0.0); float w = 0.001;                                                                             // borrado largo: sobra a cor da roupa, some qualquer traço
		for (int i = 0; i < 14; i++) { float a = float(i) * 2.39996, d = 0.022 + 0.10 * sqrt(float(i) / 14.0); vec4 q = texture(TEXTURE, clamp(uv + vec2(cos(a), sin(a)) * d, vec2(0.0), vec2(1.0))); b += q.rgb * q.a; w += q.a; }
		b /= w; float l = dot(b, vec3(0.30, 0.59, 0.11)), n = texture(ordem, UV * 0.8 + vec2(0.1, 0.06)).r;
		vec3 noite = mix(vec3(0.018, 0.014, 0.046), vec3(0.085, 0.062, 0.160), n * 0.6 + 0.4 * sorte.x), neblina = mix(vec3(0.155, 0.135, 0.225), vec3(0.294, 0.263, 0.400), n * 0.6 + 0.4 * sorte.x), roupa = mix(vec3(l), b, 0.75) * 0.62;
		float corpo = smoothstep(0.50, 0.80, UV.y + (n - 0.5) * 0.10), oco = smoothstep(0.25, 0.11, length((UV - vec2(0.52, 0.45)) * vec2(1.05, 0.88)) + (n - 0.5) * 0.06);
		vec3 e = mix(noite, mix(mix(neblina, roupa, corpo), vec3(0.020, 0.018, 0.055), oco), voz);
		float beira = c.a * (1.0 - texture(TEXTURE, uv + vec2(0.014, -0.016)).a); e += mix(ROXO, AZUL, voz) * beira * mix(1.0, 0.6, voz);
		float k = smoothstep(n - 0.14, n + 0.14, volta * 1.28 - 0.14); c.rgb = mix(e, c.rgb, k);
		float brasa = texture(ordem, UV * 0.6 + vec2(TIME * 0.010, -TIME * 0.016)).r, forca = smoothstep(0.0, 0.10, s); vec3 mal = mix(ROXO, SANGUE, smoothstep(0.46, 0.68, brasa + 0.06 * sin(TIME * 1.7))), luz = mix(OURO, mix(AZUL, mal, smoothstep(0.52, 0.85, s)), smoothstep(0.04, 0.34, s));
		float larg = 0.022 + 0.030 * brasa, risco = 1.0 - smoothstep(larg * 0.5, larg, fenda); c.rgb = mix(c.rgb, luz, risco * forca) + luz * exp(-fenda / 0.065) * 0.34 * forca * mix(1.0, 0.5, voz);
	}
	float seco = texture(ordem, vec2(0.31, UV.y * 1.7)).r * 0.6 + texture(ordem, vec2(0.77, UV.y * 4.3)).r * 0.4;            // os lados cortados viram pincelada seca
	c.a *= smoothstep(0.0, 0.07, min(UV.x, 1.0 - UV.x) - 0.075 * seco);
	COLOR = c * v_cor;
}
