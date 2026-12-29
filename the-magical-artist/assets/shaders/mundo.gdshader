shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// Peças do cenário. COLOR: r = oclusão, g = contorno, b = vento, a = camada da textura.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2DArray camadas : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D quadros : source_color, filter_linear_mipmap_anisotropic;
uniform bool e_quadro = false;
uniform vec3 tint : source_color = vec3(1.0);
// Pintura projetada (ver tools/arte/pincel.py): rgb = cor, a = profundidade do que era visível naquela vista.
uniform bool tem_pintura = false;
uniform sampler2D pintura : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform vec4 proj_u;
uniform vec4 proj_v;
uniform vec4 proj_z;
uniform vec3 proj_d = vec3(0.0, 0.0, 1.0);
uniform vec3 ajuste[21];
varying vec3 v_q;
varying float v_vira;
varying float v_pint;
varying vec3 v_wp;
varying vec3 v_no;
varying float v_ao;
varying float v_camada;
varying float v_luz;
varying float v_cor;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	w = balanca(w, COLOR.b);
	v_wp = w; v_ao = COLOR.r; v_camada = COLOR.a;
	v_no = normalize(mat3(MODEL_MATRIX) * NORMAL);
	if (tem_pintura) {
		vec4 o = vec4(VERTEX, 1.0);
		v_q = vec3(dot(proj_u, o), dot(proj_v, o), dot(proj_z, o));
		v_vira = dot(NORMAL, proj_d);
	}
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	vec3 c;
	v_luz = 0.0;
	v_pint = 0.0;
	if (e_quadro) {
		c = texture(quadros, UV).rgb;
	} else {
		int k = int(v_camada * 255.0 / 12.0);
		float esc = k == 0 ? 0.62 : (k == 1 ? 0.75 : (k == 3 || k == 4 ? 0.85 : (k == 6 || k == 7 ? 0.30 : (k == 9 ? 0.6 : (k == 17 || k == 18 ? 1.0 : 0.5)))));
		c = texture(camadas, vec3(UV * esc, float(k))).rgb;
		v_luz = k == 16 || k == 17 ? 1.0 : (k == 12 ? 0.35 : 0.0);
		if (k == 16) { c *= 0.86 + 0.20 * texture(ink_tex, UV * 0.35).r; }
		if (tem_pintura) {
			c *= ajuste[k];
			float d = (textureLod(pintura, v_q.xy, 0.0).a * 255.0 - 24.0) / 231.0;
			v_pint = smoothstep(0.10, 0.34, v_vira) * smoothstep(0.030, 0.012, d - v_q.z) * smoothstep(0.09, 0.05, v_q.z - d) * step(0.001, d);
			c = mix(c, texture(pintura, v_q.xy).rgb, v_pint);
		}
	}
	c *= tint;
	float borda;
	float cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) {
		vec2 uv = abs(v_no.y) > 0.6 ? v_wp.xz : (abs(v_no.x) > 0.7 ? v_wp.zy : v_wp.xy);
		c = mix(a_lapis(c, uv * 0.42, 1.0 - v_ao), c, cor);
	}
	v_cor = cor;
	float f = ar(v_wp), e = escuro();
	float acesa = v_luz * cor;
	ALBEDO = c * pow((1.0 - f) * e, 2.2) * (1.0 - acesa);
	vec3 up = (VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0);
	vec3 fio = c * vec3(1.0, 0.72, 0.52) * smoothstep(0.62, 0.86, fr) * smoothstep(0.1, 0.8, dot(NORMAL, up)) * 0.22 * cor;
	EMISSION = mix(PAPEL, nevoa.rgb, cor) * pow(f * e, 2.2) + (c * acesa * 1.02 + fio) * pow((1.0 - f) * mix(e, 1.0, acesa * 0.5), 2.2)
		+ vec3(0.10, 0.34, 1.0) * borda * 0.6;
	ROUGHNESS = 1.0;
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float at = clamp(ATTENUATION, 0.0, 1.0);
		float k = mix((dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.42, 1.0, at) - (1.0 - v_ao) * 0.34, 0.30 + 0.45 * at, v_pint);      // onde há pintura, só as sombras projetadas mandam: o volume já está pintado
		float n = (texture(ink_tex, v_wp.xy * 0.28 + v_wp.z * 0.1).r - 0.5) * 0.10;
		float sol = sol_filtrado(v_wp, v_no.y);
		float l = smoothstep(0.455, 0.515, k + n) * sol, l2 = smoothstep(0.16, 0.42, k + n);
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.62, 1.0, l2), vec3(1.0), l) * LIGHT_COLOR / PI;
	} else {
		DIFFUSE_LIGHT += smoothstep(0.1, 0.9, dot(NORMAL, LIGHT) * 0.5 + 0.5) * ATTENUATION * LIGHT_COLOR / PI;
	}
}
