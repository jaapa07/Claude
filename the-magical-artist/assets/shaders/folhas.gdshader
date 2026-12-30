shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Copas, capim e moitas em cartões. INSTANCE_CUSTOM: x = ficha/16, y = rampa/10, z = sorteio, w = vento. COLOR.rgb = direção da copa, a = oclusão.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D folhas : filter_linear_mipmap, repeat_disable;
uniform vec3 rampas[30] : source_color;
uniform vec3 sol_dir = vec3(0.4, 0.7, 0.55);
uniform vec3 sol_cor = vec3(1.0);
varying vec3 v_wp;
varying vec4 v_n;
varying flat vec2 v_id;
varying vec2 v_uv;

void vertex() {
	float ficha = floor(INSTANCE_CUSTOM.x * 16.0 + 0.5);
	v_id = vec2(floor(INSTANCE_CUSTOM.y * 10.0 + 0.5), INSTANCE_CUSTOM.z);
	vec2 q = UV * 0.984 + 0.008;
	v_uv = (vec2(mod(ficha, 4.0), floor(ficha / 4.0)) + q) / 4.0;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	bool haste = ficha > 3.5 && ficha != 10.0 && (ficha < 12.0 || ficha == 14.0);
	v_wp = balanca(w, INSTANCE_CUSTOM.w * (haste ? (1.0 - UV.y) * 1.3 : 0.55));
	v_n = vec4(COLOR.rgb * 2.0 - 1.0, COLOR.a);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(v_wp, 1.0);
}

void fragment() {
	vec4 t = texture(folhas, v_uv);
	if (t.a < 0.5) discard;
	float vol = dot(normalize(v_n.xyz + vec3(0.0, 0.0, 1e-4)), sol_dir) * 0.5 + 0.5;
	float v = t.r * 0.52 + vol * 0.50 - (1.0 - v_n.w) * 0.42 + (v_id.y - 0.5) * 0.10;
	int k = int(v_id.x) * 3;
	vec3 e = rampas[k], md = rampas[k + 1], l = rampas[k + 2];
	vec3 c = mix(e, md, smoothstep(0.30, 0.44, v));
	c = mix(c, l, smoothstep(0.60, 0.80, v));
	c = mix(c, e * 0.32, smoothstep(0.16, 0.05, t.r) * 0.75);
	c = mix(c, vec3(1.0, 0.95, 0.84) * (0.45 + 0.6 * t.r), step(0.3, t.g) * step(t.g, 0.8));
	c = mix(c, mix(vec3(0.07, 0.05, 0.15), vec3(0.75, 0.80, 1.0), t.r * t.r), step(0.8, t.g));
	c *= mix(sombra_cor.rgb * 1.12, sol_cor, smoothstep(0.26, 0.52, v) * mix(1.0, sol_filtrado(v_wp, 1.0), 0.8));
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(mix(vec3(0.42, 0.39, 0.45), PAPEL * 0.99, smoothstep(0.14, 0.34, t.r - (1.0 - v_n.w) * 0.1)), c, cor);
	float ne = ar(v_wp), es = escuro();
	c = pow(pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)) * (1.0 - ne) * es + pow(mix(PAPEL, nevoa.rgb, cor), vec3(1.0 / 2.2)) * ne * es, vec3(2.2));
	c = noturno(c, v_wp, 0.80);
	ALBEDO = c + vec3(0.10, 0.34, 1.0) * borda * 0.5;
	if (neblina.x > 0.001) { float nd = neblina_d(v_wp), nk = neblina_k(nd); if (nk > 0.001) ALBEDO = mix(ALBEDO, na_neblina(v_wp, nd, smoothstep(0.30, 0.10, t.r) * 0.7), nk); }
}
