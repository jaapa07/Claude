shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// A tela da Moldura (capítulo 23). Vazia: tinta roxa que gira, com dois olhos e uma boca de raiva. Com golpe preso: papel, e o golpe pintado nele. Rasgada: cacos.
uniform float presa : hint_range(0.0, 1.0) = 0.0;
uniform int forma = 0;             // 0 corte, 1 ponta, 2 giro, 3 pesado, 4 página
uniform float risco : hint_range(0.0, 1.0) = 0.0;
uniform float racha : hint_range(0.0, 1.0) = 0.0;
uniform float boca : hint_range(0.0, 1.0) = 0.0;
uniform float flash = 0.0;
uniform float azul = 0.0;
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
void fragment() {
	vec2 p = (UV - 0.5) * vec2(1.14, 1.46); p.y = -p.y; float t = TIME;
	float a = atan(p.y, p.x), r = length(p); float v = n(vec2(a * 1.6 + r * 5.0 - t * 0.5, r * 6.0 - t * 0.3)) * 0.6 + n(p * 9.0 + t * 0.4) * 0.4;
	vec3 c = mix(vec3(0.030, 0.012, 0.085), vec3(0.20, 0.07, 0.42), smoothstep(0.45, 0.85, v));
	// os olhos: duas lascas vermelhas; a boca abre quando vai morder
	vec2 e = vec2(abs(p.x) - 0.22, p.y - 0.20); float olho = (e.y - 0.45 * e.x) ; float o = step(abs(e.x), 0.15) * smoothstep(0.012, 0.0, abs(olho + 0.02) - 0.055 * (1.0 - pow(abs(e.x) / 0.15, 2.0)));
	float ab = 0.07 + 0.22 * boca; float ym = p.y + 0.26 - 0.35 * p.x * p.x; float m = step(abs(p.x), 0.36) * smoothstep(0.012, 0.0, abs(ym) - ab * (1.0 - pow(abs(p.x) / 0.36, 2.0)));
	float dente = step(abs(ym), ab * (1.0 - pow(abs(p.x) / 0.36, 2.0))) * step(0.5 * ab, abs(ym) + 0.35 * ab * abs(fract(p.x * 9.0) - 0.5) * 2.0);
	c = mix(c, vec3(0.95, 0.13, 0.20), o); c = mix(c, vec3(1.0, 0.75, 0.55), o * smoothstep(0.05, 0.0, length(vec2(e.x * 0.6 - 0.02, olho + 0.02)))); c = mix(c, vec3(0.40, 0.02, 0.10), m); c = mix(c, vec3(0.93, 0.88, 0.98), dente * m);
	// o golpe preso: papel com uma pincelada azul
	vec3 papel = vec3(0.95, 0.90, 0.78) * (0.93 + 0.10 * n(p * 26.0)); float d = 9.0; vec2 p0 = p; p /= vec2(1.32, 1.45); r = length(p); float an = p.x + p.y;          // a pincelada enche a tela
	if (forma == 0) { float q = length(p - vec2(-0.30, -0.28)); d = abs(q - 0.52) + step(0.0, -(p.x + 0.26)) + step(0.0, -(p.y + 0.24)); d -= 0.055 * smoothstep(0.0, 0.5, p.x + 0.35) * smoothstep(0.62, 0.1, p.x + 0.2); }
	else if (forma == 1) { d = seg(p, vec2(-0.36, -0.06), vec2(0.34, 0.06)) - 0.045 * smoothstep(0.40, -0.30, p.x); an = p.x; }
	else if (forma == 2) { d = abs(r - 0.33 - 0.02 * sin(a * 3.0)) - 0.045 * (0.5 + 0.5 * sin(a + 0.6)); an = a / 6.283; }
	else if (forma == 3) { d = min(seg(p, vec2(0.0, 0.42), vec2(0.0, -0.18)) - 0.07 * smoothstep(-0.25, 0.4, p.y), min(seg(p, vec2(-0.26, -0.30), vec2(0.0, -0.20)), seg(p, vec2(0.26, -0.30), vec2(0.0, -0.20))) - 0.03); an = -p.y; }
	else { float k = cos(a * 5.0); d = r - 0.24 - 0.12 * k; an = r; }
	float tr = smoothstep(0.018, 0.0, d + (1.0 - risco) * smoothstep(-0.6, 0.6, an) * 0.8) * step(0.01, risco); vec3 tinta = mix(vec3(0.10, 0.22, 0.72), vec3(0.35, 0.66, 1.0), n(p * 14.0)); papel = mix(papel, tinta, tr); p = p0; r = length(p);
	float w = n(p * 5.0) * 0.25; c = mix(c, papel, smoothstep(0.0, 0.12, presa * 1.35 - r * 0.9 - w * 0.3 + 0.02));
	// os rasgos
	vec2 g = floor(p * 4.0 + 1.6 * vec2(n(p * 2.3), n(p * 2.3 + 7.0))); float caco = h(g); if (caco < racha * 0.72) discard;
	c = mix(c, vec3(0.16, 0.42, 1.0), azul * 0.8); c = mix(c, vec3(1.0), clamp(flash, 0.0, 1.0) * 0.8); ALBEDO = c;
}
