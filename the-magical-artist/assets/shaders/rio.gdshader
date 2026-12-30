shader_type spatial;
render_mode unshaded, shadows_disabled;
// Rio de tinta viva: corre para a câmera, com veios ciano e brilho nas margens.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec2 margens = vec2(0.0, 1.0);
uniform float corre = 0.22;
varying vec3 v_wp;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wp.y += sin(v_wp.z * 0.9 + TIME * 1.3 + v_wp.x * 0.5) * 0.05;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(v_wp, 1.0);
}
void fragment() {
	vec2 p = v_wp.xz * vec2(0.11, 0.055) + vec2(0.0, -TIME * corre * 0.16);
	vec2 d = vec2(texture(ink_tex, p * 1.7 + TIME * 0.006).r, texture(ink_tex, p * 1.3 + 0.4 - TIME * 0.008).r) - 0.5;
	float n = texture(ink_tex, p * 1.6 + d * 0.34).r;
	float faixa = abs(fract(n * 5.0 + TIME * 0.03) - 0.5) * 2.0;
	float veio = smoothstep(0.90, 0.985, faixa), veu = smoothstep(0.35, 0.95, faixa);
	float cw = smoothstep(3.4, 9.0, abs(v_wp.z)) * 1.7;
	float br = min(v_wp.x - margens.x - cw * sin(0.32 * v_wp.z + 1.0), margens.y + cw * sin(0.32 * v_wp.z + 2.2) - v_wp.x) + d.x * 1.0;
	float margem = 1.0 - smoothstep(0.10, 0.85, br), fio = 1.0 - smoothstep(0.0, 0.12, abs(br - 0.42 - 0.10 * sin(TIME * 1.4 + v_wp.z)));
	vec3 c = mix(vec3(0.006, 0.012, 0.060), vec3(0.016, 0.075, 0.34), veu * 0.85);
	c = mix(c, vec3(0.03, 0.30, 0.95), margem * 0.55) + vec3(0.12, 0.62, 1.0) * veio * 0.85 + vec3(0.45, 0.85, 1.0) * fio * 0.9;
	float ceu = smoothstep(0.55, 0.95, texture(ink_tex, v_wp.xz * vec2(0.05, 0.20) + d * 0.2 + vec2(0.0, -TIME * 0.02)).a);
	c += nevoa.rgb * ceu * 0.20 + vec3(0.02, 0.05, 0.16) * smoothstep(-6.0, -26.0, v_wp.z);
	float bd, cor = cor_do_mundo(v_wp, bd);
	c = mix(mix(PAPEL * 0.92, vec3(0.40, 0.38, 0.46), veio * 0.7 + margem * 0.3), c, cor);
	ALBEDO = mix(mix(c, c * vec3(0.55, 0.62, 0.85), noite), noturno(nevoa.rgb, v_wp, 0.5), ar(v_wp) * 0.55);
	if (neblina.x > 0.001) { float nd = neblina_d(v_wp), nk = neblina_k(nd); if (nk > 0.001) ALBEDO = mix(ALBEDO, na_neblina(v_wp, nd, veio * 0.6 + fio), nk); }
}
