shader_type spatial;
render_mode unshaded, cull_disabled;
// UV = lugar no quadro da máscara (0..1); UV2 = centro do caco; COLOR.r = oclusão, COLOR.g = 1 na beirada, COLOR.b = número do caco / 9
#include "res://assets/shaders/mascara.gdshaderinc"
uniform float qual = 0.0;                    // 0 okame, 1 raposa, 2 oni, 3 risonha, 4 em branco
uniform float racha = 0.0;                   // 0 a 3; o quebrado entre um e outro é a rachadura correndo
uniform float voa = 0.0;                     // segundos desde que ela se desfez em cacos
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform float aviso : hint_range(0.0, 1.0) = 0.0;         // vai copiar: os olhos e a boca acendem
uniform vec4 luz_tinta : source_color = vec4(0.55, 0.16, 1.0, 1.0);
varying vec3 v_wp; varying vec3 v_n;
mat3 gira(vec3 e, float a) { float c = cos(a), s = sin(a); vec3 t = e * (1.0 - c); return mat3(vec3(t.x * e.x + c, t.x * e.y + s * e.z, t.x * e.z - s * e.y), vec3(t.y * e.x - s * e.z, t.y * e.y + c, t.y * e.z + s * e.x), vec3(t.z * e.x + s * e.y, t.z * e.y - s * e.x, t.z * e.z + c)); }
void vertex() {
	if (voa > 0.0) {
		float r = fract(COLOR.b * 37.0), u = fract(COLOR.b * 91.0); vec3 c = vec3((UV2.x - 0.5) * 0.42, (0.5 - UV2.y) * 0.42, 0.03); mat3 g = gira(normalize(vec3(r - 0.4, 0.6 - u, 0.5)), voa * (3.0 + 7.0 * u));
		VERTEX = g * (VERTEX - c) + c + vec3(c.x * 5.0, c.y * 2.0 + 1.6 * u, 1.3 + r) * voa * 0.9 - vec3(0.0, 4.2 * voa * voa, 0.0); NORMAL = g * NORMAL;
	}
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL);
}
void fragment() {
	if (some > 0.001 && texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4 - some * 1.08 + 0.04 < 0.0) discard;
	vec2 q = vec2(mod(qual + 0.01, 4.0) - 0.01, floor((qual + 0.01) / 4.0)); vec3 c = texture(quadros_mascara, (UV * 0.985 + 0.0075 + q) * vec2(0.25, 0.5)).rgb; vec3 n = FRONT_FACING ? normalize(v_n) : -normalize(v_n);
	float escuro = smoothstep(0.24, 0.10, lum(c)); float l = dot(n, normalize(vec3(-0.45, 0.72, 0.62))) * 0.5 + 0.5; c *= mix(vec3(0.62, 0.58, 0.82), vec3(1.05), smoothstep(0.50, 0.58, l));
	if (!FRONT_FACING) c = vec3(0.035, 0.020, 0.075);
	else {
		vec2 e = emenda(UV); float corre = racha - (e.y - 1.0); float k = clamp(corre, 0.0, 1.0), larg = 0.010 + 0.007 * smoothstep(0.4, 0.8, texture(ink_tex, UV * 1.7).r); float centro = length(UV - vec2(0.5, 0.44)); k *= smoothstep(k * 0.9 + 0.02, k * 0.9 - 0.06, centro);
		c = mix(c, c * 0.55, k * smoothstep(0.060, 0.0, e.x)); c = mix(c, vec3(0.020, 0.008, 0.045), k * smoothstep(larg, larg * 0.6, e.x)); c += luz_tinta.rgb * k * exp(-pow(e.x / 0.028, 2.0)) * (0.65 + 0.35 * sin(TIME * 5.0 + UV.y * 9.0)) * 0.8;
		c = mix(c, luz_tinta.rgb * 1.5 + vec3(0.25), escuro * aviso);
		c = mix(c, vec3(0.05, 0.03, 0.09), COLOR.g * 0.75);
	}
	float claro = luz_se_noite(v_wp); c = mix(c, mix(c * vec3(0.52, 0.60, 1.0) + vec3(0.01, 0.012, 0.05), c * luz_cor.rgb, claro), noite * (1.0 - 0.7 * aviso));
	ALBEDO = mix(c, vec3(1.0), flash);
}
