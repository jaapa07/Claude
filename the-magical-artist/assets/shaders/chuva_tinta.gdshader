shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// Chuva de tinta do segundo ato (scripts/story/ink_rain.gd): riscos que caem no plano inteiro e param em cima do guarda-chuva.
uniform vec2 tam = vec2(24.0, 7.0);
uniform float forca : hint_range(0.0, 1.0) = 0.0;
uniform float passo = 0.32;                    // distância entre os fios
uniform float vel = 9.0;
uniform vec4 abrigo = vec4(0.0, 0.0, 0.0, 0.0);  // x, y (em metros, a partir do canto de baixo), raio, 1 = aberto
uniform float cortina = 999.0;                 // daqui para a direita chove o dobro
uniform float desl = 0.0;                      // onde começa o plano no mundo, para a chuva que acompanha quem anda (rain_sheet.gd)
uniform vec3 tinta : source_color = vec3(0.10, 0.05, 0.26);
uniform vec3 luz : source_color = vec3(0.62, 0.36, 1.0);
float h(float n) { return fract(sin(n * 91.7) * 4375.5); }
void fragment() {
	vec2 p = vec2(UV.x, 1.0 - UV.y) * tam + vec2(desl, 0.0); float densa = step(cortina, p.x); float w = passo * mix(1.0, 0.45, densa); float x = p.x + p.y * 0.05; float c = floor(x / w); float r = h(c + densa * 77.0);
	float y = p.y + TIME * vel * (0.7 + 0.6 * r) + r * 40.0; float n = 2.4 + 2.2 * h(c * 1.7); float k = fract(y / n); float vivo = step(h(c * 3.1 + floor(y / n)), 0.35 + 0.65 * max(forca, densa));
	float larg = 0.5 - abs(fract(x / w) - 0.5); float risco = smoothstep(0.42 + 0.05 * (1.0 - k), 0.5, larg) * smoothstep(0.0, 0.05, k) * smoothstep(0.42, 0.12, k);
	vec2 d = p - abrigo.xy; float seco = abrigo.w * step(abs(d.x), abrigo.z * 0.98) * step(d.y, 0.32 * (1.0 - d.x * d.x / max(abrigo.z * abrigo.z, 0.01)));
	ALBEDO = mix(tinta, luz, 0.25 + 0.75 * smoothstep(0.24, 0.05, k)); ALPHA = risco * vivo * max(forca, densa * step(0.01, forca)) * (1.0 - seco) * 0.85;
}
