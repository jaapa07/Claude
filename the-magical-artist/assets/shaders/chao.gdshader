shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// Terreno com faixas pintadas de 16 m que se repetem de lado (duas por região, misturadas para não se notar a repetição).
// COLOR: r = oclusão, g = terra forçada (0.5 = vale o que a faixa pintada mostra), b = calçamento.
// UV: x = região (0 vila, 1 mata, 2 serra, 3 castelo), y = altura dentro da faixa.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2DArray camadas : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2DArray faixas : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 v_wp;
varying vec3 v_no;
varying vec4 v_c;
varying vec2 v_f;
varying float v_cor;

void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_no = NORMAL; v_c = COLOR; v_f = UV;
}

// vai e volta entre a e b, sem emenda
float dobra(float v, float a, float b) { return a + (b - a) * (1.0 - abs(mod((v - a) / (b - a), 2.0) - 1.0)); }

vec3 regiao(sampler2DArray s, vec2 u, float r, float ab, vec2 dx, vec2 dy) {
	vec3 c = ab < 0.997 ? textureGrad(s, vec3(u, r * 2.0), dx, dy).rgb : vec3(0.0);
	return ab > 0.003 ? mix(c, textureGrad(s, vec3(u.x + 0.37, u.y, r * 2.0 + 1.0), dx, dy).rgb, ab) : c;
}

void fragment() {
	vec2 p = v_wp.xz;
	vec3 no = normalize(v_no);
	float n = texture(ink_tex, p * 0.085).r, n2 = texture(ink_tex, p * 0.37).a;
	float f = (n - 0.5) * 0.75 + (n2 - 0.5) * 0.32;
	vec2 u = vec2(v_wp.x / 16.0, v_f.y), dx = dFdx(u), dy = dFdy(u);
	float ab = smoothstep(0.44, 0.56, texture(ink_tex, vec2(v_wp.x * 0.017, v_wp.z * 0.011 + 0.3)).r);
	float a = v_c.g + f * 0.22, b = v_c.b + f * 0.45, k = no.y + (n - 0.5) * 0.24;
	float v = u.y < 0.015 ? dobra(u.y, 0.015, 0.30) : (u.y > 0.985 ? dobra(u.y, 0.74, 0.985) : u.y);
	float terra = smoothstep(0.72, 0.77, a), pedra = smoothstep(0.47, 0.55, b), chao = smoothstep(0.64, 0.76, k);
	float z = clamp(v_f.x, 0.0, 3.0), z0 = min(floor(z), 2.0), zf = smoothstep(0.42, 0.58, z - z0 + f * 0.5);
	vec3 c = vec3(0.0);
	if (chao > 0.0) {
		vec2 q = vec2(u.x, terra > 0.5 ? dobra(u.y, 0.455, 0.585) : v);
		c = zf < 0.997 ? regiao(faixas, q, z0, ab, dx, dy) : vec3(0.0);
		if (zf > 0.003) c = mix(c, regiao(faixas, q, z0 + 1.0, ab, dx, dy), zf);
		if (pedra > 0.0) c = mix(c, regiao(faixas, vec2(u.x, v), 3.0, ab, dx, dy), pedra);
	}
	if (chao < 1.0) {
		vec2 lado = (abs(no.x) > abs(no.z) ? v_wp.zy : v_wp.xy) * vec2(0.26, -0.26);
		vec3 r = textureGrad(camadas, vec3(lado, 6.0), dFdx(lado), dFdy(lado)).rgb;
		c = mix(r, c, chao);
	}
	float traco = max(1.0 - smoothstep(0.0, 0.030, abs(a - 0.745)), max((1.0 - smoothstep(0.0, 0.030, abs(b - 0.51))) * 1.4, 1.0 - smoothstep(0.0, 0.045, abs(k - 0.70))));
	c = mix(c, c * vec3(0.40, 0.32, 0.52), clamp(traco, 0.0, 1.0) * 0.55);
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_c.r) * 0.8 + clamp(traco, 0.0, 1.0) * 0.8), c, cor);
	v_cor = cor;
	float ne = ar(v_wp), e = escuro(), lz = luz_se_noite(v_wp);
	c = noturno_com(c, lz, 1.0);
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = (ne > 0.0005 ? noturno_com(mix(PAPEL, nevoa.rgb, cor), lz, 0.55) * pow(ne * e, 2.2) : vec3(0.0)) + vec3(0.10, 0.34, 1.0) * borda * 0.55;
	ROUGHNESS = 1.0;
	if (neblina.x > 0.001) {
		float nd = neblina_d(v_wp), nk = neblina_k(nd);
		if (nk > 0.001) { float tr = clamp(max(clamp(traco, 0.0, 1.0) * 0.8, smoothstep(0.075, 0.02, lum(c)) * 0.5) + smoothstep(0.02, 0.07, fwidth(lum(c))) * 0.25, 0.0, 1.0); ALBEDO *= 1.0 - nk; EMISSION = mix(EMISSION, na_neblina(v_wp, nd, tr), nk); }
	}
}

void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float n = texture(ink_tex, v_wp.xz * 0.21).a - 0.5;
		float k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.40, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_c.r) * 0.62 + n * 0.08;
		DIFFUSE_LIGHT += mix(mix(vec3(0.63, 0.60, 0.63), sombra_cor.rgb, v_cor) * mix(0.66, 1.0, smoothstep(0.10, 0.36, k)), vec3(1.0), smoothstep(0.50, 0.56, k) * sol_filtrado(v_wp, 1.0)) * LIGHT_COLOR / PI;
	} else {
		DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI;
	}
}
