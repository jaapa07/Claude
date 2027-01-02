shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled;
// Contorno de pincel: o modelo inflado e visto por dentro. A espessura varia como traço à mão.
#include "res://assets/shaders/mundo.gdshaderinc"
#include "res://assets/shaders/quebra.gdshaderinc"

uniform sampler2D tex : source_color, filter_linear_mipmap, hint_default_black;
uniform float largura = 2.4;
uniform vec4 cor : source_color = vec4(0.03, 0.035, 0.10, 1.0);
uniform float cor_da_peca = 0.22;
uniform float chato : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform vec3 pivo = vec3(0.0);
uniform bool do_mundo = false;
uniform vec4 portal = vec4(0.0);
uniform vec4 orbe = vec4(0.0);      // o círculo do orbe (capítulo 29): raio positivo = só dentro dele, negativo = só fora

varying vec3 v_wp;
varying float v_alt;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(sombra > 0.001 || sem_rosto > 0.001 ? pedaco(VERTEX, COLOR.b, COLOR.a, UV2.y, TIME) : VERTEX, 1.0)).xyz;
	if (do_mundo && COLOR.b > 0.001) w = balanca(w, COLOR.b);          // o contorno acompanha o pano que o vento leva
	vec3 f = INV_VIEW_MATRIX[2].xyz;
	w -= f * dot(w - pivo, f) * chato * 0.985;
	v_wp = w; v_alt = w.y - MODEL_MATRIX[3].y;
	vec4 clip = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
	vec3 nv = mat3(VIEW_MATRIX) * mat3(MODEL_MATRIX) * NORMAL;
	vec2 d = normalize((PROJECTION_MATRIX * vec4(nv, 0.0)).xy + vec2(1e-5));
	float n = textureLod(ink_tex, w.xy * 0.23 + w.z * 0.1, 0.0).r;
	float px = largura * mix(0.12, 1.0, COLOR.g) * (0.62 + 0.76 * n) * clamp(15.0 / clip.w, 0.35, 1.6) * VIEWPORT_SIZE.y / 1080.0;
	px = max(px, min(px * clamp(2160.0 / VIEWPORT_SIZE.y - 1.0, 1.0, 2.6), 1.0));            // em tela pequena o traço fino não some entre os pixels
	if (do_mundo) px *= 1.0 + 0.45 * noite * max(luz_cor.w - 1.0, 0.0);                      // no Abismo o risco de prata é o que se lê: mais grosso
	clip.xy += d / VIEWPORT_SIZE * 2.0 * px * clip.w;
	vec4 tras = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w - f * (0.012 + chato * 0.05), 1.0);
	clip.z = tras.z / tras.w * clip.w;            // recua só na profundidade, para não cobrir o modelo
	POSITION = clip;
}

void fragment() {
	if (dot(portal.xyz, portal.xyz) > 0.5 && dot(v_wp, portal.xyz) < portal.w) discard;
	if (orbe.w != 0.0 && (distance(v_wp, orbe.xyz) - abs(orbe.w)) * sign(orbe.w) > 0.0) discard;
	if (some > 0.001) {
		float n = texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4;
		if (n < some * 1.08 - 0.04) discard;
	}
	vec3 c = mix(cor.rgb, texture(tex, UV).rgb * 0.35, cor_da_peca);
	if (sombra > 0.001 || sem_rosto > 0.001) {
		float f1 = texture(ink_tex, v_wp.xy * 0.55 + vec2(TIME * 0.015, -TIME * 0.05)).r, f2 = texture(ink_tex, v_wp.xy * 1.4 + vec2(-TIME * 0.02, -TIME * 0.09)).a;
		if (sombra > 0.6 && f1 * 0.7 + f2 * 0.3 + v_alt * 3.4 < smoothstep(0.6, 1.0, sombra) * 0.60 * fumaca) discard;
		float k = smoothstep(0.0, 0.4, max(sombra, sem_rosto)), dentro = smoothstep(0.20, 0.62, abs(dot(normalize(NORMAL), VIEW)));      // o que se vê pelos buracos é o oco da pessoa
		vec3 luz = cor_da_fenda(f1, TIME);
		vec3 oco = mix(vec3(0.010, 0.006, 0.030), mix(luz, ROXO, sem_rosto * 0.6) * 0.50, smoothstep(0.50, 0.86, f1 * 0.6 + f2 * 0.4));
		c = mix(c, mix(mix(vec3(0.05, 0.10, 0.60), ROXO * 0.62, smoothstep(0.5, 0.9, sombra)) * (0.55 + f1), oco, dentro), k);
	}
	if (do_mundo) {
		float b;
		c = mix(vec3(0.30, 0.27, 0.32), c, cor_do_mundo(v_wp, b));
		if (noite * (luz_cor.w - 1.0) > 0.01) c = mix(c, vec3(0.34, 0.74, 0.98), noite * (1.0 - luz_da_noite(v_wp)) * (1.0 - 0.75 * ar(v_wp)));      // no Abismo o contorno é de prata
		if (neblina.x > 0.001) { float nd = neblina_d(v_wp), nk = neblina_k(nd); if (nk > 0.001) c = mix(c, na_neblina(v_wp, nd, 1.0), nk); }
	}
	ALBEDO = c;
}
