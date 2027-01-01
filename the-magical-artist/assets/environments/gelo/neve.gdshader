shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// O chão do reino do gelo (mundo 3): neve macia com ondulação de vento e, onde COLOR.b passa de 0.5, gelo liso com rachaduras. Paredão é sempre gelo.
// Lê a mesma textura da areia (nada novo na memória): R = ondinhas, G = grão, B = ondulação larga. COLOR.r = oclusão.
#include "res://assets/shaders/mundo.gdshaderinc"
#include "res://assets/environments/gelo/gelo.gdshaderinc"
uniform sampler2D areia : repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 v_wp;
varying vec3 v_no;
varying vec2 v_c;
varying float v_cor;
varying float v_gelo;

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
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_c.r) * 0.8), c, cor);
	v_cor = cor; float ne = ar(v_wp), e = escuro(), lz = luz_se_noite(v_wp); c = noturno_com(c, lz, 1.0);
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = (ne > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(ne * e, 2.2) : vec3(0.0)) + vec3(0.10, 0.34, 1.0) * borda * 0.55 + c * g * 0.10 * (1.0 - ne); ROUGHNESS = 1.0;
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float n = texture(ink_tex, v_wp.xz * 0.21).a - 0.5, k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.40, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_c.r) * 0.5 + n * 0.10 + v_gelo * 0.10;
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.78, 1.0, smoothstep(0.10, 0.40, k)), vec3(1.0), smoothstep(0.56, 0.64, k)) * LIGHT_COLOR / PI;
	} else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI;
}
