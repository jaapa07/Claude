shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// Areia do Deserto dos Papiros (capítulo 10). Uma pintura que se repete nos dois sentidos, em dois tamanhos, com a crista das dunas riscada e o vento correndo por cima.
// COLOR: r = oclusão, b = tábuas e pedra (não usado ainda). A malha é a mesma das outras fases (tools/arte/nivel.py).
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D areia : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec3 clara : source_color = vec3(1.0, 0.965, 0.89);
uniform vec3 funda : source_color = vec3(0.96, 0.78, 0.62);
uniform float sopro = 1.0;                     // quanto se vê o vento levando areia
varying vec3 v_wp;
varying vec3 v_no;
varying float v_ao;
varying float v_cor;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_no = NORMAL; v_ao = COLOR.r; }

void fragment() {
	vec2 p = v_wp.xz; vec3 no = normalize(v_no); float n = texture(ink_tex, p * 0.045).r;
	vec2 q = vec2(p.x + p.y * 0.18, p.y - v_wp.y * 1.4);                      // na duna alta a pintura escorre junto com a encosta
	vec3 a = texture(areia, q * vec2(0.11, 0.21)).rgb, b = texture(areia, q * vec2(0.021, 0.034) + 0.31).rgb;
	float reta = smoothstep(0.70, 0.985, no.y); a = mix(vec3(0.78, 0.66, 0.50), a, reta * 0.58 + 0.10);        // na encosta em pé as marcas do vento somem: é areia lisa
	vec3 c = a * mix(vec3(1.0), b * 1.35, 0.22 * reta); c *= mix(clara, funda, smoothstep(0.30, 0.75, n + (0.86 - no.y) * 1.6) * 0.42);
	float crista = smoothstep(0.93, 0.80, no.y) * smoothstep(0.62, 0.74, no.y); c *= 1.0 - crista * 0.16;
	float fio = texture(ink_tex, vec2(p.x * 0.035 - TIME * 0.085, p.y * 0.42 + v_wp.y * 0.3)).a * texture(ink_tex, vec2(p.x * 0.012 - TIME * 0.05, p.y * 0.07)).r;
	c = mix(c, vec3(1.0, 0.97, 0.88), smoothstep(0.30, 0.46, fio) * 0.26 * sopro * (0.25 + 0.75 * reta));
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_ao) * 0.8), c, cor);
	v_cor = cor; float ne = ar(v_wp), e = escuro(), lz = luz_se_noite(v_wp); c = noturno_com(c, lz, 1.0);
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = (ne > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(ne * e, 2.2) : vec3(0.0)) + vec3(0.10, 0.34, 1.0) * borda * 0.55; ROUGHNESS = 1.0;
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float n = texture(ink_tex, v_wp.xz * 0.21).a - 0.5, k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.40, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_ao) * 0.5 + n * 0.05;
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.72, 1.0, smoothstep(0.10, 0.40, k)), vec3(1.0), smoothstep(0.585, 0.635, k)) * LIGHT_COLOR / PI;
	} else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI;
}
