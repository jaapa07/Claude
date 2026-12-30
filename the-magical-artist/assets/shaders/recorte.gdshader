shader_type spatial;
render_mode unshaded, cull_disabled;
// Árvores e moitas pintadas em cartões que olham para a câmera (só no giro) e balançam. Também projetam sombra.
// INSTANCE_CUSTOM: x = sorteio, y = tom (0,5 = como pintado), z = vento, w = 1 camada distante. COLOR.rgb multiplica a cor.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D pintura : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform vec3 sol_cor = vec3(1.0);
uniform float pe = 0.5;                       // onde o tronco toca o chão (0..1 na largura)
varying vec3 v_wp;
varying vec3 v_k;

void vertex() {
	vec3 c = MODEL_MATRIX[3].xyz; float lx = length(MODEL_MATRIX[0].xyz), ly = length(MODEL_MATRIX[1].xyz);
	float topo = 1.0 - UV.y, t = TIME * 0.9 + INSTANCE_CUSTOM.x * 20.0;
	vec3 d = MAIN_CAM_INV_VIEW_MATRIX[0].xyz;
	vec3 r = (INSTANCE_CUSTOM.w > 0.5 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(d.x, 0.0, d.z))) * sign(MODEL_MATRIX[0].x + 1e-5);
	vec3 w = c + r * (VERTEX.x + 0.5 - pe) * lx + vec3(0.0, VERTEX.y * ly, 0.0);
	float s = (sin(t + w.x * 0.3) * 0.6 + sin(t * 1.9 + w.y * 0.8) * 0.4) * topo * topo * INSTANCE_CUSTOM.z * vento;
	w += r * s * 0.16 + vec3(0.0, -abs(s) * 0.03, 0.0);
	v_wp = w; v_k = INSTANCE_CUSTOM.xyz;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	vec2 u = UV + (vec2(texture(ink_tex, v_wp.xy * 0.11 + TIME * 0.018).r, texture(ink_tex, v_wp.xy * 0.13 - TIME * 0.015 + 0.4).r) - 0.5) * 0.011 * v_k.z * smoothstep(1.0, 0.6, UV.y);
	vec4 t = texture(pintura, u);
	float a = (t.a - 0.5) / max(fwidth(t.a), 0.02) + 0.5;
	float dc = distance(v_wp, CAMERA_POSITION_WORLD);
	if (dc < 5.0) a -= smoothstep(4.8, 3.2, dc + (texture(ink_tex, FRAGCOORD.xy * 0.013).b - 0.5) * 0.8);       // perto demais da lente: some
	if (a < 0.5) discard;
	vec3 c = t.rgb * mix(0.78, 1.18, v_k.y) * sol_cor;
	float bd, cor = cor_do_mundo(v_wp, bd);
	if (cor < 0.999) {
		float l = lum(t.rgb), h = texture(ink_tex, v_wp.xy * 0.42).g;
		c = mix(mix(mix(vec3(0.40, 0.37, 0.43), PAPEL * 0.99, smoothstep(0.03, 0.34, l)), vec3(0.42, 0.38, 0.44), smoothstep(0.60, 0.8, h) * smoothstep(0.20, 0.04, l) * 0.7), c, cor);
	}
	float ne = ar(v_wp), es = escuro();
	c = pow(pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)) * (1.0 - ne) * es + pow(mix(PAPEL, nevoa.rgb, cor), vec3(1.0 / 2.2)) * ne * es, vec3(2.2));
	c = noturno(c * mix(1.0, smoothstep(0.45, 0.98, t.a), noite), v_wp, 0.80);
	ALBEDO = c + vec3(0.10, 0.34, 1.0) * bd * 0.5;
	if (neblina.x > 0.001) {
		float nd = neblina_d(v_wp), nk = neblina_k(nd);
		if (nk > 0.001) { float be = smoothstep(0.98, 0.72, textureLod(pintura, u, 2.5).a); ALBEDO = mix(ALBEDO, na_neblina(v_wp, nd, max(be, smoothstep(0.10, 0.015, lum(t.rgb)) * 0.55)), nk); }
	}
}
