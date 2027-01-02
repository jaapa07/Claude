shader_type spatial;
render_mode unshaded, cull_back, shadows_disabled;
// Peça do cenário dentro do mar: as mesmas texturas das camadas, sem sol; a luz vem da superfície e a água toma a cor com a distância.
#include "res://assets/environments/mar/mar.gdshaderinc"
uniform sampler2DArray camadas : source_color, repeat_enable, filter_linear_mipmap;
uniform vec3 tinta : source_color = vec3(1.0);
uniform float areia = 0.0;                     // 2 = areia dura, a que se quebra; 1 = a duna do fundo, -1 = a areia que faz o teto
uniform float lume = 1.0;                      // lanternas: 0 = apagada
uniform float perto = 1.0;                     // reflexos dançando (só no que fica perto)
varying vec3 v_wp;
varying vec3 v_no;
varying float v_ao;
varying float v_k;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_no = normalize(mat3(MODEL_MATRIX) * NORMAL); v_ao = COLOR.r; v_k = COLOR.a; }
void fragment() {
	vec3 cam = INV_VIEW_MATRIX[3].xyz, n = normalize(v_no), c; float acesa = 0.0;
	if (areia != 0.0) {
		float g = texture(ink_tex, v_wp.xz * 0.06).r - 0.5, r = sin(v_wp.x * 2.1 + v_wp.z * 1.4 + g * 9.0);
		c = mix(vec3(0.34, 0.25, 0.20), vec3(0.62, 0.50, 0.36), clamp(0.55 + g + 0.20 * smoothstep(0.2, 0.9, r), 0.0, 1.0));
		if (areia < 0.0) c *= 0.55;
		if (areia > 1.5) c = mix(vec3(0.50, 0.30, 0.16), vec3(0.95, 0.68, 0.36), smoothstep(-0.3, 0.3, sin(v_wp.y * 3.2 + g * 6.0) * 0.5 + g));
	} else {
		int k = int(v_k * 255.0 / 12.0); float esc = k == 0 ? 0.62 : (k == 1 ? 0.75 : (k == 3 || k == 4 ? 0.85 : (k == 6 || k == 7 ? 0.20 : 0.5)));
		c = texture(camadas, vec3(UV * esc, float(k))).rgb; if (k == 16 || k == 17) acesa = lume; c *= mix(tinta, vec3(1.0), acesa);
	}
	float l = dot(n, vec3(-0.22, 0.82, 0.53)) * 0.5 + 0.5 - (1.0 - v_ao) * (areia == 0.0 ? 0.30 : 0.0), claro = smoothstep(0.50, 0.57, l);
	if (areia < 0.0) claro = 0.35;
	if (areia > 1.5) claro = smoothstep(0.05, 1.0, l);
	vec3 v = c * mix(areia > 1.5 ? vec3(0.50, 0.56, 0.95) : vec3(0.20, 0.30, 0.66), vec3(0.86, 1.06, 1.16), claro);
	if (perto > 0.0) {
		vec2 q = v_wp.xz * 0.11 + v_wp.y * vec2(0.05, 0.03); float a = texture(ink_tex, q + TIME * vec2(0.016, 0.010)).r, b = texture(ink_tex, q * 1.2 - TIME * vec2(0.013, 0.015) + 0.4).r;
		v += vec3(0.10, 0.42, 0.52) * smoothstep(0.050, 0.0, abs(a - b)) * smoothstep(0.1, 0.7, areia < 0.0 ? 0.8 : n.y) * perto * exp(-(topo - v_wp.y) / (fundo * 0.9));
	}
	float fr = 1.0 - max(dot(n, normalize(cam - v_wp)), 0.0); if (areia == 0.0) v += vec3(0.010, 0.120, 0.620) * smoothstep(0.66, 0.92, fr) * 0.8;      // beirada azul-elétrica
	v = mix(v, c * 1.7, acesa); ALBEDO = mix(v, agua(cam, v_wp), nevoa_mar(cam, v_wp) * (1.0 - 0.6 * acesa));
}
