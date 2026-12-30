shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, shadows_disabled;
// Desenho que ainda é só contorno: a linha treme como lápis de luz, e a tinta entra por onde o pincel passa.
// Serve para os prêmios dos baús e para o rabisco que mostra qual página abre uma fechadura.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D desenho : source_color, filter_linear_mipmap, hint_default_transparent;
uniform sampler2D ordem : filter_linear, hint_default_white;   // em que ordem o pincel passou
uniform float progresso = -0.1;
uniform float esboco : hint_range(0.0, 1.5) = 1.0;             // força da linha
uniform float cheio : hint_range(0.0, 1.0) = 0.0;              // um véu da tinta por dentro do contorno
uniform float acende : hint_range(0.0, 2.0) = 0.0;
uniform float papel : hint_range(0.0, 1.0) = 0.0;             // clarão de papel atrás, para ler em qualquer fundo
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform vec4 linha : source_color = vec4(0.55, 0.85, 1.0, 1.0);

void fragment() {
	vec2 uv = UV + 0.006 * (texture(ink_tex, UV * 0.8 + floor(TIME * 7.0) * 0.37).rg - 0.5);
	vec4 t = texture(desenho, UV);
	float m = textureLod(desenho, uv, 2.2).a, fundo = textureLod(desenho, UV, 4.6).a;
	float fio = 1.0 - smoothstep(0.10, 0.42, abs(m - 0.5)), grao = texture(ink_tex, uv * 2.3).r;
	fio *= smoothstep(0.16, 0.46, grao + 0.12);
	float o = texture(ordem, UV).r, feito = smoothstep(o - 0.02, o + 0.02, progresso), molhado = feito * (1.0 - smoothstep(0.0, 0.12, progresso - o));
	float n = texture(ink_tex, UV * 0.9).r * 0.65 + texture(ink_tex, UV * 2.1).r * 0.35, corte = smoothstep(some * 1.15 - 0.10, some * 1.15 + 0.02, n);
	float tinta = t.a * feito, risco = max(fio, t.a * cheio) * min(esboco, 1.15) * (1.0 - tinta), luz = fundo * (1.0 - t.a) * acende * 0.55;
	vec3 c = t.rgb * 1.06 + vec3(0.35, 0.68, 1.0) * molhado * 0.8;
	c = mix(c, vec3(0.92, 0.98, 1.0), clamp(acende - 0.75, 0.0, 1.0));
	vec3 l = linha.rgb * (0.86 + 0.24 * sin(TIME * 3.0 + UV.y * 6.0));
	l = mix(vec3(0.02, 0.05, 0.26), l, clamp(fio + smoothstep(0.55, 0.85, lum(t.rgb)) * 0.7, 0.0, 1.0));
	float a = clamp(tinta + risco + luz * (1.0 - tinta - risco), 0.0, 1.0);
	ALBEDO = mix(mix(vec3(0.40, 0.74, 1.0), l, clamp(risco / max(risco + luz, 0.001), 0.0, 1.0)), c, clamp(tinta / max(a, 0.001), 0.0, 1.0));
	float pa = papel * smoothstep(0.50, 0.24, length((UV - 0.5) * vec2(1.0, 0.98)) + 0.10 * (texture(ink_tex, UV * 0.7).r - 0.5)) * 0.88;
	float at = a + pa * (1.0 - a); ALBEDO = mix(mix(vec3(0.62, 0.86, 1.0), vec3(1.0, 0.96, 0.86), pa), ALBEDO, a / max(at, 0.001));
	ALPHA = at * corte;
}
