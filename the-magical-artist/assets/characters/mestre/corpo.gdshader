shader_type spatial;
render_mode unshaded, cull_disabled;
// O Mestre das Máscaras: o pano dele, tomado pela tinta do humor. A cor nova desce da máscara até os pés; no fim a tinta escorre e o pano volta.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_black;      // rgb = cor pintada, a = linhas das dobras
uniform vec4 velho[4] : source_color;                       // fundo, plano, borda, veio do humor que sai
uniform vec4 novo[4] : source_color;                        // e do que entra
uniform float troca : hint_range(0.0, 1.0) = 1.0;
uniform float gente : hint_range(0.0, 1.0) = 0.0;            // 1 = só o pano, sem tinta
uniform float energia = 1.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform float vulto : hint_range(0.0, 1.0) = 0.0;            // as cópias do riso: só tinta e beirada
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);
varying vec3 v_wp;
varying vec3 v_n;
varying vec3 v_dir;
varying vec4 v_c;
varying float v_h;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_h = (w.y - pivo.y) / alto; w = no_mundo(w, COLOR.b, TIME, INV_VIEW_MATRIX[2].xyz);
	v_wp = w; v_c = COLOR; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); v_dir = INV_VIEW_MATRIX[0].xyz; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	if (!FRONT_FACING && abs(v_c.g - 0.2) < 0.02) discard;              // o forro só se vê por dentro: por fora ele furava o casaco
	float falta = 1.0; if (risca < 1.0) { falta = risca * 1.12 - ordem(v_wp, v_dir); if (falta < 0.0) discard; }
	float man = texture(ink_tex, v_wp.xy * 0.42 + v_wp.z * 0.2).r, resta = 1.0; if (some > 0.0) { resta = man * 0.7 + 0.3 * v_h - some * 1.15 + 0.10; if (resta < 0.0) discard; }
	vec4 t = texture(tex, UV); t.a = max(t.a - 0.094, 0.0) * 1.104; vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp), nn = normalize(v_n) * (FRONT_FACING ? 1.0 : -1.0); float fr = 1.0 - max(dot(nn, vis), 0.0), l = dot(nn, normalize(luz)) * 0.5 + 0.5 - (1.0 - v_c.r) * 0.38;
	float corre = texture(ink_tex, vec2(v_wp.x * 0.9 + v_wp.z, v_wp.y * 0.16)).r - 0.5, d = troca * 1.5 - 0.15 - abs(0.80 - v_h) * 1.35 + corre * 0.40, q = smoothstep(0.0, 0.03, d), frente = troca < 1.0 ? smoothstep(0.06, 0.0, abs(d)) : 0.0;
	vec3 fundo = mix(velho[0].rgb, novo[0].rgb, q), plano = mix(velho[1].rgb, novo[1].rgb, q), borda = mix(velho[2].rgb, novo[2].rgb, q), veio = mix(velho[3].rgb, novo[3].rgb, q);
	float seca = gente > 0.0 ? smoothstep(-0.04, 0.04, v_h - 1.08 + gente * 1.35 + corre * 0.35) : 0.0, k = max(v_c.a, vulto) * (1.0 - seca), lm = lum(t.rgb);
	vec3 pano = t.rgb * mix(vec3(0.50, 0.46, 0.66), vec3(1.0), smoothstep(0.46, 0.52, l)); 
	vec3 tinta = mix(fundo, plano, smoothstep(0.015, 0.34, lm) * (0.35 + 0.65 * smoothstep(0.35, 0.75, man))); tinta = mix(tinta * 0.42, tinta, smoothstep(0.46, 0.52, l)) + plano * smoothstep(0.72, 0.76, l) * 0.22; tinta += pano * smoothstep(0.35, 0.80, lm) * 0.30;      // o que era claro ainda clareia por baixo da tinta
	vec3 c = mix(pano, tinta, k * 0.90); float r = smoothstep(0.66, 0.80, fr + (man - 0.5) * 0.18);
	c = mix(c, borda, r * 0.70 * max(k, 0.25 * (1.0 - seca))); c += veio * smoothstep(0.35, 0.95, t.a) * k * energia * (0.25 + 0.7 * texture(ink_tex, v_wp.xy * 0.22 + vec2(TIME * 0.05, -TIME * 0.09)).r);
	c = mix(c, borda * 1.2 + 0.12, frente * 0.95 * step(0.02, k)); if (gente > 0.0 && gente < 1.0) c = mix(c, vec3(0.75, 0.92, 1.0), smoothstep(0.05, 0.0, abs(v_h - 1.08 + gente * 1.35 + corre * 0.35)));
	if (vulto > 0.0) c = mix(c, borda, smoothstep(0.35, 0.85, fr) * 0.6);
	if (volume < 1.0) { float ce = texture(ink_tex, vec2(v_wp.x * 0.12, v_wp.y * 2.6)).r; c = mix(c, borda * mix(0.60, 1.10, smoothstep(0.35, 0.65, ce)), 1.0 - smoothstep(0.15, 0.95, volume + (ce - 0.5) * 0.3)); }
	if (risca < 1.0) c = mix(c, borda * 1.25 + 0.10, smoothstep(0.05, 0.0, falta)); if (some > 0.0) c = mix(borda * 1.2 + 0.1, c, smoothstep(0.0, 0.08, resta));
	ALBEDO = mix(c, vec3(1.0), flash);
}
