shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// O papel aceso do teatro de sombras. "cena": 0 = a praça, 1 = a estrada na chuva, 2 = a noite da carroça. "redonda": vira a lua da janela.
#include "res://assets/shaders/ink.gdshaderinc"
uniform vec2 tam = vec2(6.0, 2.6);
uniform float luz : hint_range(0.0, 1.0) = 0.0;
uniform float cena = 0.0;
uniform float chuva = 0.0;
uniform float redonda = 0.0;
uniform float anda = 0.0;                // o fundo corre quando os bonecos caminham

float monte(float x, float k) { return 0.5 * sin(x * 0.9 + k) + 0.3 * sin(x * 2.1 + k * 2.3) + 0.12 * sin(x * 4.7 + k); }
void fragment() {
	vec2 m = (UV - 0.5) * tam; m.y = -m.y; float r = length(m) / (tam.y * 0.5); if (redonda > 0.5 && r > 1.0) discard;
	vec4 n = texture(ink_tex, m * 0.21 + 0.3); vec2 fo = m / tam * 2.0; float v = redonda > 0.5 ? r : length(fo * vec2(0.86, 0.80));
	vec3 quente = mix(vec3(1.0, 0.93, 0.68), vec3(0.96, 0.60, 0.26), smoothstep(0.25, 1.15, v)), fria = mix(vec3(0.86, 0.93, 1.0), vec3(0.36, 0.44, 0.78), smoothstep(0.2, 1.15, v)), lua = mix(vec3(1.0, 0.96, 0.84), vec3(0.78, 0.66, 0.72), smoothstep(0.3, 1.1, v));
	vec3 c = cena < 0.5 ? quente : (cena < 1.5 ? fria : lua); c *= 0.93 + 0.12 * n.r; float y = m.y + tam.y * 0.5; float x = m.x + anda;
	vec3 e = mix(c, vec3(0.13, 0.06, 0.18), 0.34); if (cena < 1.5) c = mix(c, e, smoothstep(0.02, -0.02, y - tam.y * 0.46 - 0.34 * monte(x * 0.55, 1.0)) * 0.65); c = mix(c, e, smoothstep(0.02, -0.02, y - tam.y * 0.20 - 0.16 * monte(x * 0.95, 4.0)) * 0.8); c = mix(c, vec3(0.10, 0.045, 0.14), smoothstep(0.012, -0.012, y - 0.15));
	if (chuva > 0.0) { vec2 q = vec2(m.x * 1.5 + m.y * 0.28, m.y * 0.34 + TIME * 2.3); float f = fract(sin(floor(q.x * 13.0) * 91.7) * 4375.5); float g = smoothstep(0.86, 1.0, fract(q.y * (0.8 + f * 0.5) + f * 7.0)) * step(0.35, f) * smoothstep(0.5, 0.2, abs(fract(q.x * 13.0) - 0.5)); c = mix(c, vec3(0.16, 0.14, 0.40), g * chuva * 0.62); }
	float fibra = smoothstep(0.55, 0.75, texture(ink_tex, m * vec2(0.8, 0.06)).a) * 0.05; c *= 1.0 - fibra; float b = redonda > 0.5 ? smoothstep(1.0, 0.93, r) : smoothstep(0.0, 0.10, min(tam.x * 0.5 - abs(m.x), tam.y * 0.5 - abs(m.y))); c = mix(c * 0.45, c, b);
	vec3 apagada = vec3(lum(c)) * vec3(0.20, 0.19, 0.34); ALBEDO = mix(apagada, c * 1.06, luz);
}
