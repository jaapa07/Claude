shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// O mesmo chão, cortado na frente enquanto ele nada por baixo (scripts/world/sand_dive.gd). Igual a areia.gdshader, mais o corte.
// Areia do Deserto dos Papiros (capítulo 10): cor lisa e quente, grão fino, ondinhas curtas do vento em manchas (nunca no chão inteiro) e a duna mais clara na crista.
// A textura não é cor: R = ondinhas, G = grão, B = ondulação larga (tools/arte/deserto_pinturas.py). COLOR.r = oclusão.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D areia : repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec3 clara : source_color = vec3(0.960, 0.790, 0.530);
uniform vec3 funda : source_color = vec3(0.850, 0.610, 0.370);
uniform vec3 crista_cor : source_color = vec3(1.0, 0.890, 0.680);
uniform float corte = 12.0;                      // a areia mais perto da câmera do que isto some
uniform float sopro = 1.0;                     // quanto se vê o vento levando areia
varying vec3 v_wp;
varying vec3 v_no;
varying float v_ao;
varying float v_cor;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_no = NORMAL; v_ao = COLOR.r; }

void fragment() {
	if (v_wp.z > corte + 0.16 * sin(v_wp.x * 1.7) + 0.09 * sin(v_wp.x * 4.3 + 1.0)) discard;
	vec2 p = v_wp.xz; vec3 no = normalize(v_no); float n = texture(ink_tex, p * 0.045).r;
	vec2 q = vec2(p.x + p.y * 0.22, p.y - v_wp.y * 1.2);
	float larga = texture(areia, q * vec2(0.021, 0.034) + 0.31).b - 0.5, grao = texture(areia, q * 0.41).g - 0.5, chato = smoothstep(0.80, 0.97, no.y);
	float onda = texture(areia, (q + larga * vec2(2.4, 1.6)) * vec2(0.060, 0.098)).r - 0.5, onde = smoothstep(0.40, 0.66, texture(ink_tex, p * vec2(0.027, 0.041) + 0.17).r + larga * 0.5);
	vec3 c = mix(funda, clara, clamp(0.66 + larga * 1.1 - (0.90 - no.y) * 0.9, 0.0, 1.0));
	c *= 1.0 + onda * mix(0.12, 0.60, onde) * chato + grao * 0.15;                          // a ondinha só aparece em manchas; o resto é areia lisa
	c = mix(c, crista_cor, smoothstep(1.4, 4.6, v_wp.y) * 0.42 * smoothstep(0.55, 0.85, no.y));
	float fio = texture(ink_tex, vec2(p.x * 0.05 - TIME * 0.085, p.y * 0.16 + v_wp.y * 0.1)).r * texture(ink_tex, vec2(p.x * 0.012 - TIME * 0.05, p.y * 0.07)).r;
	c = mix(c, vec3(1.0, 0.95, 0.84), smoothstep(0.34, 0.56, fio) * 0.22 * sopro);          // véus de areia fina correndo rente ao chão
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_ao) * 0.8), c, cor);
	v_cor = cor; float ne = ar(v_wp), e = escuro(), lz = luz_se_noite(v_wp); c = noturno_com(c, lz, 1.0);
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = (ne > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(ne * e, 2.2) : vec3(0.0)) + vec3(0.10, 0.34, 1.0) * borda * 0.55; ROUGHNESS = 1.0;
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float n = texture(ink_tex, v_wp.xz * 0.21).a - 0.5, k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.40, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_ao) * 0.5 + n * 0.10;
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.72, 1.0, smoothstep(0.10, 0.40, k)), vec3(1.0), smoothstep(0.585, 0.635, k)) * LIGHT_COLOR / PI;
	} else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI;
}
