shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled, fog_disabled;
// O fundo pintado: um plano muito longe, que acompanha a câmera e desliza devagar.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D a : source_color, filter_linear, repeat_enable;
uniform sampler2D b : source_color, filter_linear, repeat_enable;
uniform float passa = 0.0;          // 0 = pintura a, 1 = pintura b
uniform vec2 desliza = vec2(0.0);   // x da câmera, y do chão
uniform float alto = 46.0;
uniform float base = -13.0;
uniform vec3 olho;
uniform vec4 lua = vec4(0.62, 0.17, 0.060, 0.0);   // lugar no céu (uv), raio e quanto já foi pintada (0..1)
varying vec3 v_wp;
float sorte(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// O mesmo quadro de noite: azul fundo, estrelas de pincel e a lua que o Sakray pintou.
vec3 de_noite(vec3 c, vec2 u, vec2 tela) {
	if (luz_cor.w > 1.5) {      // o Abismo: papel preto com risco de prata, e lá no alto o buraco por onde ele caiu
		float r0 = length((u - lua.xy) * vec2(2.4, 1.0) / lua.z), m0 = texture(ink_tex, (u - lua.xy) * 3.0).r - 0.5;
		vec3 p0 = papel_preto(c) * mix(0.35, 1.05, smoothstep(0.02, 0.62, u.y)); p0 += vec3(0.05, 0.16, 0.26) * exp(-r0 * 0.34) * lua.w;
		return mix(p0, vec3(0.72, 0.88, 0.96), smoothstep(1.06, 0.94, r0 + m0 * 0.5) * lua.w);
	}
	float l = lum(c), quente = smoothstep(0.10, 0.45, c.r - c.b) * smoothstep(0.35, 0.8, l), alt = smoothstep(0.52, 0.02, u.y);
	vec3 n = mix(vec3(l), c, 0.35) * vec3(0.085, 0.16, 0.50) * mix(0.75, 1.0, l); n = mix(n, mix(vec3(0.010, 0.022, 0.105), vec3(0.045, 0.100, 0.330), smoothstep(-0.2, 0.45, u.y)) + n * 0.45, alt * 0.75);
	for (int k = 0; k < 2; k++) {
		vec2 g = tela * (k == 0 ? 0.62 : 1.35), i = floor(g), f = fract(g) - 0.5; float s = sorte(i + float(k) * 31.0);
		vec2 o = (vec2(sorte(i + 3.1), sorte(i + 7.7)) - 0.5) * 0.7; float t = 0.6 + 0.4 * sin(TIME * (1.0 + 2.0 * s) + s * 40.0), d = length(f - o) + 0.35 * min(abs(f.x - o.x), abs(f.y - o.y));
		n += vec3(0.75, 0.86, 1.0) * step(k == 0 ? 0.70 : 0.62, s) * smoothstep(0.075 * s + 0.02, 0.0, d) * t * alt * (k == 0 ? 1.2 : 0.7);
	}
	vec2 q = (u - lua.xy) * vec2(2.4, 0.84) / lua.z; float r = length(q), m = texture(ink_tex, q * 0.16 + 0.3).r, giro = fract(atan(q.y, q.x) / 6.28318 + 0.25);
	float volta = (r * 0.92 + giro * 0.30) / 1.30, pintou = smoothstep(volta - 0.03, volta + 0.03, lua.w * 1.12);
	float disco = smoothstep(1.03, 0.97, r + (m - 0.5) * 0.10) * pintou;
	n += vec3(0.16, 0.30, 0.70) * exp(-r * 0.62) * 0.55 * lua.w;
	return mix(n, mix(vec3(0.62, 0.74, 0.95), vec3(1.0, 0.985, 0.90), smoothstep(0.30, 0.62, m + 0.16 * (1.0 - r))), disco);
}

void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
vec2 dobra(vec2 u) { return vec2(clamp(abs(mod(u.x + 1.0, 2.0) - 1.0), 0.0005, 0.9995), clamp(u.y, 0.004, 0.996)); }
// Acima da borda da pintura o céu continua: espelha as nuvens e vai virando a cor média do alto.
vec3 ceu(sampler2D s, vec2 u) {
	if (u.y > 0.06) return texture(s, dobra(u)).rgb;
	vec3 m = vec3(0.0); for (int i = 0; i < 6; i++) m += texture(s, vec2(0.08 + 0.17 * float(i), 0.03 + 0.02 * float(i % 2))).rgb;
	return mix(texture(s, dobra(vec2(u.x + min(u.y, 0.0) * 0.25, abs(u.y) * 0.8))).rgb, m / 6.0, smoothstep(0.06, -0.34, u.y) * 0.92);
}

void fragment() {
	vec3 d = v_wp - CAMERA_POSITION_WORLD;
	vec3 fr = -INV_VIEW_MATRIX[2].xyz; vec2 f = normalize(fr.xz);
	float prof = dot(d.xz, f), giro = atan(f.x, -f.y);
	vec2 p = vec2(dot(d.xz, vec2(-f.y, f.x)) / prof * 84.0, d.y / prof * 84.0 + CAMERA_POSITION_WORLD.y - desliza.y);
	vec2 u = vec2((p.x + giro * 70.0 + desliza.x * 0.16) / (alto * 2.4) + 0.5, 1.0 - (p.y - base) / alto);
	vec3 c = mix(ceu(a, u), ceu(b, u), smoothstep(0.0, 1.0, clamp(passa * 1.6 - 0.3 + (texture(ink_tex, u * 0.7).r - 0.5) * 0.6, 0.0, 1.0)));
	// embaixo a pintura acaba: antes da última linha o vale se fecha em névoa (visto dos telhados, no capítulo 8)
	if (u.y > 0.70) c = mix(c, nevoa.rgb * mix(0.62, 1.0, smoothstep(1.25, 0.80, u.y)), smoothstep(0.76, 0.93, u.y + (texture(ink_tex, vec2(u.x * 1.6 + TIME * 0.002, u.y * 0.7)).r - 0.5) * 0.10));
	float xm = CAMERA_POSITION_WORLD.x + d.x / max(-d.z, 0.01) * 26.0;      // onde este ponto do céu cai no mapa
	float bd, cor = cor_do_mundo(vec3(mix(xm, CAMERA_POSITION_WORLD.x, clamp(abs(giro) * 2.0, 0.0, 1.0)), p.y * 0.22, -12.0), bd);
	if (cor < 0.999) {
		float l = lum(c), h = texture(ink_tex, u * vec2(6.0, 2.6)).g;
		vec3 pp = mix(vec3(0.60, 0.55, 0.56), PAPEL * 1.02, smoothstep(0.04, 0.42, l)) * (0.95 + 0.07 * texture(ink_tex, u * 9.0).b);
		c = mix(mix(pp, vec3(0.42, 0.38, 0.44), smoothstep(0.62, 0.8, h) * smoothstep(0.22, 0.05, l) * 0.7), c, cor);
	}
	c += vec3(0.10, 0.34, 1.0) * bd * 0.35;
	if (noite > 0.001) c = mix(c, de_noite(c, u, p), noite * smoothstep(0.0, 1.0, clamp(noite * 2.2 - u.y * 0.9 + (texture(ink_tex, u * 0.9).r - 0.5) * 0.5, 0.0, 1.0)));
	if (neblina.x > 0.001) {
		float nk = smoothstep(-6.0, 10.0, min(xm - neblina.y, neblina.z - xm)) * neblina.x;
		if (nk > 0.001) c = mix(c, na_neblina(vec3(xm, p.y * 0.35, 0.0), 13.0, smoothstep(0.30, 0.02, lum(c)) * 0.9), nk);
	}
	ALBEDO = c * pow(1.0 - penumbra * 0.50, 2.2);
}
