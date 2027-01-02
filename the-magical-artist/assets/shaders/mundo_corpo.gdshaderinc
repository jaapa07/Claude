// Corpo das peças do cenário, usado por mundo.gdshader e por lacuna.gdshader (o que o Sakray ainda está pintando).
#include "res://assets/shaders/mundo.gdshaderinc"
#ifdef LACUNA
#include "res://assets/shaders/lacuna.gdshaderinc"
varying float v_d;
#endif
#ifdef ORBE
uniform vec4 orbe = vec4(0.0);                 // o que já foi (raio positivo: só dentro do círculo) ou o que sobrou (negativo: só fora)
#endif
#ifdef NEVE
#include "res://assets/environments/gelo/gelo.gdshaderinc"
#endif
uniform sampler2DArray camadas : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D quadros : source_color, filter_linear_mipmap_anisotropic;
uniform bool e_quadro = false;
uniform vec3 tint : source_color = vec3(1.0);
uniform float lume = 1.0;                      // lanternas que acendem e apagam (0 = papel sem chama)
uniform float claro = 0.0;                     // quanto ignora a sombra projetada (as máscaras da festa leem até no fundo da barraca)
uniform float sempre = 0.0;                    // 1 = tem cor mesmo onde o mundo ainda é papel
// Pintura projetada (ver tools/arte/pincel.py): rgb = cor, a = profundidade do que era visível naquela vista.
uniform bool tem_pintura = false;
uniform sampler2D pintura : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform vec4 proj_u;
uniform vec4 proj_v;
uniform vec4 proj_z;
uniform vec3 proj_d = vec3(0.0, 0.0, 1.0);
uniform vec3 ajuste[24];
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
#ifdef LACUNA
	float dd;
	VERTEX = encaixa(VERTEX, dd);
	v_d = dd;
#endif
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
#ifdef ORBE
	float od = distance(v_wp, orbe.xyz) - abs(orbe.w) + (texture(ink_tex, v_wp.xy * 0.4 + v_wp.z * 0.2).r - 0.5) * 0.5;
	if (od * sign(orbe.w) > 0.0) discard;
#endif
	vec3 c;
	v_luz = 0.0;
	v_pint = 0.0;
	if (e_quadro) {
		c = texture(quadros, UV).rgb;
	} else {
		int k = int(v_camada * 255.0 / 12.0);
		float esc = k == 0 ? 0.62 : (k == 1 ? 0.75 : (k == 3 || k == 4 ? 0.85 : (k == 6 || k == 7 ? 0.20 : (k == 9 ? 0.6 : (k == 21 ? 0.42 : (k == 17 || k == 18 ? 1.0 : 0.5))))));
		c = texture(camadas, vec3(UV * esc, float(k))).rgb;
		v_luz = k == 16 || k == 17 ? 1.0 : (k == 12 ? 0.35 : 0.0);
		if (k == 16) { c *= 0.86 + 0.20 * texture(ink_tex, UV * 0.35).r; }
		if (k == 16 || k == 17) { v_luz *= min(lume, 1.0); c = mix(mix(vec3(lum(c)), c, 0.45) * vec3(0.62, 0.60, 0.66), c, lume); }
		if (tem_pintura) {
			c *= ajuste[k];
			float d = (textureLod(pintura, v_q.xy, 0.0).a * 255.0 - 24.0) / 231.0;
			v_pint = smoothstep(0.10, 0.34, v_vira) * smoothstep(0.030, 0.012, d - v_q.z) * smoothstep(0.09, 0.05, v_q.z - d) * step(0.001, d);
			c = mix(c, texture(pintura, v_q.xy).rgb, v_pint);
		}
	}
	c *= tint;
#ifdef NEVE
	float fg = 1.0 - max(dot(NORMAL, VIEW), 0.0), nv = texture(ink_tex, v_wp.xz * 0.19 + v_wp.y * 0.07).r - 0.5;
	if (!e_quadro && int(v_camada * 255.0 / 12.0) == 14) { c = cor_do_gelo(v_wp, v_no, fg); v_pint = 0.0; }
	nv = smoothstep(0.34, 0.50, v_no.y + nv * 0.55) * smoothstep(0.10, 0.45, v_ao) * (1.0 - min(v_luz * 2.0, 1.0));
	c = mix(c, vec3(0.930, 0.955, 0.985), nv); v_pint *= 1.0 - nv;
#endif
	float borda;
	float cor = cor_do_mundo(v_wp, borda);
	cor = max(cor, sempre); borda *= 1.0 - sempre;
	if (cor < 0.999) {
		vec2 uv = abs(v_no.y) > 0.6 ? v_wp.xz : (abs(v_no.x) > 0.7 ? v_wp.zy : v_wp.xy);
		c = mix(a_lapis(c, uv * 0.42, 1.0 - v_ao), c, cor);
	}
	v_cor = cor;
	float f = ar(v_wp), e = escuro();
	float acesa = v_luz * cor, lz = luz_se_noite(v_wp);
	c = mix(noturno_com(c, lz, 0.9), c * mix(1.0, 1.25, noite), acesa);
	ALBEDO = c * pow((1.0 - f) * e, 2.2) * (1.0 - acesa);
	vec3 up = (VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0);
	vec3 fio = c * vec3(1.0, 0.72, 0.52) * smoothstep(0.62, 0.86, fr) * smoothstep(0.1, 0.8, dot(NORMAL, up)) * 0.22 * cor;
	EMISSION = (f > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(f * e, 2.2) : vec3(0.0)) + (c * acesa * 1.02 + fio) * pow((1.0 - f) * mix(e, 1.0, acesa * 0.5), 2.2)
		+ vec3(0.10, 0.34, 1.0) * borda * 0.6;
#ifdef ORBE
	EMISSION += vec3(0.25, 0.65, 1.0) * smoothstep(0.30, 0.0, abs(od)) * step(0.05, abs(orbe.w));
#endif
	ROUGHNESS = 1.0;
	if (neblina.x > 0.001) {
		float nd = neblina_d(v_wp), nk = neblina_k(nd);
		if (nk > 0.001) { float tr = max(smoothstep(0.62, 0.90, fr) * 0.55, smoothstep(0.055, 0.012, lum(c)) * 0.42); tr = max(tr, smoothstep(0.40, 0.16, v_ao) * 0.94); ALBEDO *= 1.0 - nk; EMISSION = mix(EMISSION, na_neblina(v_wp, nd, tr), nk); }
	}
#ifdef LACUNA
	float g = texture(ink_tex, v_wp.xy * 0.55 + v_wp.z * 0.2).a, d = v_d + (g - 0.5) * 0.05;
	float fresca = 1.0 - smoothstep(0.02, 0.30, d), tem = step(0.0, d);
	vec3 molhada = mix(vec3(0.010, 0.020, 0.110), vec3(0.02, 0.16, 0.80), smoothstep(0.45, 0.95, fr) + 0.25 * g);
	ALBEDO *= 1.0 - fresca;
	EMISSION = mix(EMISSION, molhada + vec3(0.20, 0.75, 1.0) * smoothstep(0.075, 0.0, abs(d - 0.02)) * 1.3, fresca);
	// o que falta é só um esboço a lápis no ar, que pulsa de leve
	float risco = smoothstep(0.52, 0.30, texture(ink_tex, vec2(v_wp.x + v_wp.y * 0.6, v_wp.y - v_wp.x * 0.5) * 0.55 + v_wp.z * 0.3).g);
	float pulso = 0.5 + 0.5 * sin(TIME * 2.4 - v_wp.x * 1.3);
	ALBEDO *= tem;
	EMISSION = mix(mix(PAPEL * 1.02, vec3(0.16, 0.26, 0.62), risco * 0.75) + vec3(0.02, 0.09, 0.22) * pulso, EMISSION, tem);
	ALPHA = mix((0.30 + 0.34 * risco + 0.10 * pulso) * esboco, 1.0, tem);
#endif
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float at = max(clamp(ATTENUATION, 0.0, 1.0), claro);
		float k = mix((dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.42, 1.0, at) - (1.0 - v_ao) * 0.34, 0.30 + 0.45 * at, v_pint);      // onde há pintura, só as sombras projetadas mandam: o volume já está pintado
		float n = (texture(ink_tex, v_wp.xy * 0.28 + v_wp.z * 0.1).r - 0.5) * 0.10;
		float sol = sol_filtrado(v_wp, v_no.y);
		float l = smoothstep(0.455, 0.515, k + n) * sol, l2 = smoothstep(0.16, 0.42, k + n);
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.62, 1.0, l2), vec3(1.0), l) * LIGHT_COLOR / PI;
	} else {
		DIFFUSE_LIGHT += smoothstep(0.1, 0.9, dot(NORMAL, LIGHT) * 0.5 + 0.5) * ATTENUATION * LIGHT_COLOR / PI;
	}
}
