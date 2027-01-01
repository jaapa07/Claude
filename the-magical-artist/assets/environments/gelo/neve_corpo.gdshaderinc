// O corpo do chão do gelo, partilhado: neve.gdshader (o de sempre) e neve_papel.gdshader (o chão que vira papel e some, capítulo 22: define CHAO_DE_PAPEL).
#include "res://assets/shaders/mundo.gdshaderinc"
#include "res://assets/environments/gelo/gelo.gdshaderinc"
uniform sampler2D areia : repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 v_wp;
varying vec3 v_no;
varying vec2 v_c;
varying float v_cor;
varying float v_gelo;

#ifdef CHAO_DE_PAPEL
uniform vec3 folha_onde = vec3(0.0, 2.4, 0.0);      // x da primeira folha, largura, quantas
uniform float folha_est[72];                         // 0 = neve, até 1 = virou papel, de 1 a 2 = rasga, 2 = não há mais chão
uniform float folha_azul[72];                        // tinta fresca de quem acabou de redesenhar
float est_de(int i) { return i >= 0 && i < int(folha_onde.z) ? folha_est[i] : 0.0; }
// Troca a neve pelo papel e abre o rasgo. Devolve falso onde não há mais chão.
bool no_papel(vec3 w, inout vec3 c, inout float luz) {
	if (folha_onde.z < 0.5 || abs(w.z) > 4.3) return true;
	float n = texture(ink_tex, w.xz * 0.19).r, n2 = texture(ink_tex, w.xz * 0.61 + 0.3).r - 0.5;
	float x = (w.x - folha_onde.x + (texture(ink_tex, vec2(w.z * 0.13, 0.37)).r - 0.5) * 0.55 + n2 * 0.10) / folha_onde.y; int i = int(floor(x)); float fx = fract(x) * folha_onde.y, zb = 3.45 - abs(w.z) + n2 * 0.34 + (n - 0.5) * 0.5;
	float e = est_de(i), e0 = est_de(i - 1), e1 = est_de(i + 1), az = (i >= 0 && i < int(folha_onde.z)) ? folha_azul[i] : 0.0;
	if (e <= 0.001 && az <= 0.001 && e0 < 1.02 && e1 < 1.02) return true;
	float k = smoothstep(0.0, 0.30, zb), papel = smoothstep(n * 0.7, n * 0.7 + 0.3, min(e, 1.0) * 1.05) * k;
	float risco = texture(ink_tex, w.xz * vec2(0.34, 0.20)).g, dobra = smoothstep(0.045, 0.0, abs(fract(w.x * 0.42 + w.z * 0.13 + n * 0.3) - 0.5)) * 0.5;
	vec3 p = PAPEL * (0.96 + 0.10 * texture(ink_tex, w.xz * 0.5).b) ; p = mix(p, vec3(0.42, 0.36, 0.44), smoothstep(0.66, 0.92, risco) * 0.45 + dobra * 0.5);
	c = mix(c, p, papel);
	float medo = e > 0.02 && e < 2.0 ? (0.55 + 0.45 * sin(TIME * 11.0)) * min(e, 1.0) : 0.0, perto_da_beira = min(min(e0 > 0.5 ? 9.0 : fx, e1 > 0.5 ? 9.0 : folha_onde.y - fx), zb); // a folha condenada pisca na beirada
	vec3 alarme = vec3(1.0, 0.29, 0.48); float fio = smoothstep(0.30, 0.10, perto_da_beira) * step(0.0, zb) * medo; c = mix(c, alarme, fio * 0.9); luz += fio * 0.5;
	float rasgo = 9.0;                                                                       // distância até onde o chão acabou
	if (e >= 1.0) { float g = (e - 1.0) * 1.25 - 0.10 - abs(n - 0.5) * 0.9 - max(0.0, 0.25 - zb); rasgo = zb > 0.0 ? -g * 1.6 : -zb; if (e >= 1.995) rasgo = -zb; if (rasgo < 0.0) return false; }
	if (e0 >= 1.995 && zb > -0.3) rasgo = min(rasgo, e >= 1.995 ? rasgo : max(fx, -zb)); if (e1 >= 1.995 && zb > -0.3) rasgo = min(rasgo, e >= 1.995 ? rasgo : max(folha_onde.y - fx, -zb));
	c = mix(c, PAPEL * 1.04, smoothstep(0.46, 0.30, rasgo)); c = mix(c, vec3(0.085, 0.055, 0.20), smoothstep(0.15, 0.08, rasgo)); luz += smoothstep(0.50, 0.12, rasgo) * 0.10;
	if (az > 0.001) { float t = smoothstep(0.35, 0.75, texture(ink_tex, w.xz * vec2(0.10, 0.9)).r + az * 0.6 - 0.3) * k * az; c = mix(c, vec3(0.12, 0.34, 1.0), t * 0.85); luz += t * 0.7; }
	return true;
}
#endif

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_no = NORMAL; v_c = COLOR.rb; }

void fragment() {
	vec2 p = v_wp.xz; vec3 no = normalize(v_no); float n = texture(ink_tex, p * 0.050).r;
	float larga = texture(areia, p * vec2(0.021, 0.034) + 0.31).b - 0.5, grao = texture(areia, p * 0.47).g - 0.5;
	float onda = texture(areia, (p + larga * vec2(2.4, 1.6)) * vec2(0.040, 0.066)).r - 0.5;
	vec3 neve = mix(vec3(0.700, 0.800, 0.930), vec3(0.955, 0.970, 0.985), clamp(0.62 + larga * 1.3 - (0.92 - no.y) * 1.3, 0.0, 1.0));
	neve *= 1.0 + onda * 0.16 * smoothstep(0.75, 0.95, no.y) + grao * 0.07;
	float fio = texture(ink_tex, vec2(p.x * 0.05 - TIME * 0.075, p.y * 0.16)).r * texture(ink_tex, vec2(p.x * 0.012 - TIME * 0.045, p.y * 0.07)).r;
	neve = mix(neve, vec3(1.0), smoothstep(0.34, 0.56, fio) * 0.30);                         // véus de neve fina correndo rente ao chão
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0);
	float g = max(smoothstep(0.46, 0.60, v_c.g + (n - 0.5) * 0.42), smoothstep(0.62, 0.48, no.y));
	vec3 c = mix(neve, cor_do_gelo(v_wp, no, fr), g); v_gelo = g;
	c = mix(c, vec3(0.52, 0.68, 0.90), 0.55 * (1.0 - smoothstep(0.0, 0.16, abs(g - 0.5))));      // a beirada da neve faz um traço
#ifdef CHAO_DE_PAPEL
	float aceso = 0.0; if (!no_papel(v_wp, c, aceso)) discard;
#else
	const float aceso = 0.0;
#endif
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_c.r) * 0.8), c, cor);
	v_cor = cor; float ne = ar(v_wp), e = escuro(), lz = luz_se_noite(v_wp); c = noturno_com(c, lz, 1.0);
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = (ne > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(ne * e, 2.2) : vec3(0.0)) + vec3(0.10, 0.34, 1.0) * borda * 0.55 + c * (g * 0.10 + aceso) * (1.0 - ne); ROUGHNESS = 1.0;
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float n = texture(ink_tex, v_wp.xz * 0.21).a - 0.5, k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.40, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_c.r) * 0.5 + n * 0.10 + v_gelo * 0.10;
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.78, 1.0, smoothstep(0.10, 0.40, k)), vec3(1.0), smoothstep(0.56, 0.64, k)) * LIGHT_COLOR / PI;
	} else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI;
}
