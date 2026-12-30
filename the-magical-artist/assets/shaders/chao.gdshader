shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// Terreno. COLOR: r = oclusão, g = caminho de terra, b = calçamento. UV.x = campo (0) a serra e castelo (1).
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2DArray camadas : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 v_wp;
varying vec3 v_no;
varying vec4 v_c;
varying float v_tom;
varying float v_cor;

void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_no = NORMAL; v_c = COLOR; v_tom = UV.x;
}

void fragment() {
	vec2 p = v_wp.xz;
	vec3 no = normalize(v_no);
	float n = texture(ink_tex, p * 0.085).r, n2 = texture(ink_tex, p * 0.37).a, m = texture(ink_tex, p * 0.021).r;
	float f = (n - 0.5) * 0.75 + (n2 - 0.5) * 0.32;
	vec3 g = texture(camadas, vec3(p * 0.30, 14.0)).rgb;
	float lg = lum(g);
	vec3 seca = mix(vec3(0.21, 0.13, 0.30), mix(vec3(0.46, 0.33, 0.52), vec3(0.86, 0.66, 0.55), smoothstep(0.18, 0.42, lg)), smoothstep(0.02, 0.24, lg));
	vec3 alp = mix(g * vec3(0.86, 0.98, 1.12), vec3(0.56, 0.47, 0.72) * (0.55 + 1.5 * lg), smoothstep(0.42, 0.78, m + (n2 - 0.5) * 0.35) * 0.62);      // capim da serra: verde frio com urze
	g = mix(g * mix(vec3(0.92, 1.0, 0.96), vec3(1.35, 1.12, 0.72), smoothstep(0.35, 0.75, m)), alp, smoothstep(0.15, 0.65, v_tom));
	g = mix(g, seca, smoothstep(0.80, 0.95, v_tom));
	vec3 t = texture(camadas, vec3(p * 0.27, 13.0)).rgb * mix(vec3(1.0), vec3(0.80, 0.78, 0.98), v_tom);
	vec3 s = texture(camadas, vec3(p * 0.40, 0.0)).rgb * 1.06;
	vec2 lado = abs(no.x) > abs(no.z) ? v_wp.zy : v_wp.xy;
	vec3 r = texture(camadas, vec3(vec2(lado.x, -lado.y) * 0.26, 6.0)).rgb;
	float a = v_c.g + f * 0.55, b = v_c.b + f * 0.45, k = no.y + (n - 0.5) * 0.24;
	vec3 c = mix(g, t, smoothstep(0.44, 0.54, a));
	c = mix(c, s, smoothstep(0.47, 0.55, b));
	c = mix(r, c, smoothstep(0.64, 0.76, k));
	float traco = max(1.0 - smoothstep(0.0, 0.035, abs(a - 0.49)), max((1.0 - smoothstep(0.0, 0.030, abs(b - 0.51))) * 1.4, 1.0 - smoothstep(0.0, 0.045, abs(k - 0.70))));
	c = mix(c, c * vec3(0.40, 0.32, 0.52), clamp(traco, 0.0, 1.0) * 0.55);
	float borda, cor = cor_do_mundo(v_wp, borda);
	if (cor < 0.999) c = mix(a_lapis(c, p * 0.30, (1.0 - v_c.r) * 0.8 + clamp(traco, 0.0, 1.0) * 0.8), c, cor);
	v_cor = cor;
	float ne = ar(v_wp), e = escuro();
	ALBEDO = c * pow((1.0 - ne) * e, 2.2);
	EMISSION = mix(PAPEL, nevoa.rgb, cor) * pow(ne * e, 2.2) + vec3(0.10, 0.34, 1.0) * borda * 0.55;
	ROUGHNESS = 1.0;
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
