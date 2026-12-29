shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
// Portal de luz: anel de tinta que gira, roda de letras acesas, estrela e um miolo de luz por onde as armas atravessam.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D selo : filter_linear_mipmap_anisotropic, hint_default_black;   // r = runas, g = claridade do anel, b = estrela, a = corpo do anel
uniform float abre : hint_range(0.0, 1.0) = 1.0;
uniform float energia = 1.0;
uniform float gira = 0.0;                 // ângulo extra (cada portal começa num lugar)
uniform float pulso = 0.0;                // 1 = algo acabou de atravessar
uniform vec4 clara : source_color = vec4(0.94, 0.99, 1.0, 1.0);
uniform vec4 media : source_color = vec4(0.36, 0.74, 1.0, 1.0);
uniform vec4 funda : source_color = vec4(0.055, 0.085, 0.46, 1.0);
uniform vec4 tinta : source_color = vec4(0.022, 0.028, 0.14, 1.0);

vec2 roda(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

void fragment() {
	vec2 p = UV * 2.0 - 1.0; float e = 1.0 - pow(1.0 - abre, 3.0); float R = length(p) / max(e, 0.001);
	float ang = atan(p.y, p.x) + gira + (1.0 - e) * 5.0 * (1.2 - R); vec2 q = vec2(cos(ang), sin(ang)) * R; float t = TIME;
	float n = texture(ink_tex, vec2(ang / TAU * 2.0 + t * 0.05, R * 0.6)).r;
	// miolo: luz que escorre para fora em espiral
	float fluxo = texture(ink_tex, vec2(ang / TAU * 3.0 + R * 0.9 + t * 0.10, R * 0.55 - t * 0.42)).a; float raio = texture(ink_tex, vec2(ang / TAU * 5.0 - t * 0.03, 0.2 + t * 0.05)).a;
	float k = clamp(R / 0.66, 0.0, 1.0); float claro = clamp(1.10 - k * 1.05 + (fluxo - 0.5) * 0.75 * k + pow(raio, 3.0) * 0.35 * (1.0 - k) + pulso * 0.5 * (1.0 - k), 0.0, 1.0);
	vec3 c = mix(funda.rgb, media.rgb, smoothstep(0.10, 0.52, claro)); c = mix(c, clara.rgb, smoothstep(0.50, 0.86, claro));
	float a = 1.0 - smoothstep(0.62, 0.66, R + (n - 0.45) * 0.05);
	// estrela de pinceladas sobre a luz
	float es = texture(selo, roda(q, -t * 0.35) * 0.5 + 0.5).b * step(R, 0.99); c = mix(c, mix(clara.rgb, vec3(0.10, 0.22, 0.95), smoothstep(0.45, 0.9, claro)), es * 0.85); a = max(a, es * 0.9);
	// faixa das letras
	float faixa = smoothstep(0.625, 0.65, R) * (1.0 - smoothstep(0.785, 0.805, R)); c = mix(c, mix(tinta.rgb, funda.rgb, 0.55 + 0.4 * n), faixa * (1.0 - es)); a = max(a, faixa * 0.90);
	float ru = texture(selo, roda(q, t * 0.45) * 0.5 + 0.5).r * step(R, 0.99); c = mix(c, clara.rgb, ru); c += media.rgb * ru * 0.4; a = max(a, ru);
	// dois anéis de tinta girando em sentidos contrários
	vec2 u1 = roda(q, -t * 0.95) / 1.02; vec4 s1 = texture(selo, u1 * 0.5 + 0.5) * step(length(u1), 0.99); vec2 u2 = roda(vec2(-q.x, q.y), -t * 0.65 + 1.3) / 0.90; vec4 s2 = texture(selo, u2 * 0.5 + 0.5) * step(length(u2), 0.99);
	vec3 ci = mix(tinta.rgb, media.rgb * 1.05, smoothstep(0.18, 0.62, s2.g)); c = mix(c, ci, s2.a * 0.92); a = max(a, s2.a * 0.92); ci = mix(tinta.rgb, media.rgb * 1.15, smoothstep(0.18, 0.62, s1.g)); c = mix(c, ci, s1.a); a = max(a, s1.a);
	// clarão em volta
	float halo = smoothstep(1.0, 0.72, R) * smoothstep(0.55, 0.80, R); c = mix(c, media.rgb, halo * (1.0 - a)); a = max(a, halo * 0.30 * energia);
	c += clara.rgb * pulso * 0.35 * (1.0 - smoothstep(0.0, 0.9, R));
	ALBEDO = c; ALPHA = clamp(a, 0.0, 1.0) * smoothstep(0.0, 0.12, abre) * (1.0 - smoothstep(0.97, 1.0, R));
}
