shader_type spatial;
render_mode unshaded, cull_back;
// Tinta da raiva: crosta quase preta, veios e beirada de vermelhão.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_black;      // rgb = cor pintada, a = brilho
uniform vec4 plano : source_color = vec4(0.30, 0.03, 0.05, 1.0);
uniform vec4 borda : source_color = vec4(0.84, 0.10, 0.06, 1.0);
uniform vec4 veio : source_color = vec4(0.50, 0.05, 0.03, 1.0);
uniform float energia = 1.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);
varying vec3 v_wp;
varying vec3 v_n;
varying vec3 v_dir;
varying float v_ao;
varying float v_tr;                                                                        // peça sem contorno (forro, avesso do pano) também não acende na beirada
varying float v_h;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_h = (w.y - pivo.y) / alto; w = no_mundo(w, COLOR.b, TIME, INV_VIEW_MATRIX[2].xyz);
	v_wp = w; v_ao = COLOR.r; v_tr = COLOR.g; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); v_dir = INV_VIEW_MATRIX[0].xyz; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	float falta = 1.0; if (risca < 1.0) { falta = risca * 1.12 - ordem(v_wp, v_dir); if (falta < 0.0) discard; }
	vec4 t = texture(tex, UV); t.a = max(t.a - 0.094, 0.0) * 1.104;
	vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp), nn = normalize(v_n); float fr = 1.0 - abs(dot(nn, vis)), l = dot(nn, normalize(luz)) * 0.5 + 0.5 - (1.0 - v_ao) * 0.35;
	vec3 corpo = t.rgb * mix(0.62, 1.0, smoothstep(0.10, 0.42, max(t.r, lum(t.rgb)))), p = plano.rgb, b = borda.rgb, v = veio.rgb;
	float az = 0.0, frente = 0.0;
	if (azul > 0.0) {                                                                       // o azul sobe por ele como tinta que o papel puxa
		float s = azul * 1.35 - 0.10 - v_h + (texture(ink_tex, vec2(v_wp.x * 0.9 + v_wp.z, v_wp.y * 0.16)).r - 0.5) * 0.42;
		az = smoothstep(0.0, 0.03, s); frente = smoothstep(0.07, 0.0, abs(s)); float q = max(t.r, t.g);
		corpo = mix(corpo, mix(vec3(0.010, 0.016, 0.075), vec3(0.055, 0.20, 0.95), smoothstep(0.12, 0.85, q)), az); p = mix(p, vec3(0.050, 0.085, 0.42), az); b = mix(b, vec3(0.13, 0.33, 1.0), az); v = mix(v, vec3(0.30, 0.70, 1.0), az);
	}
	vec3 c = mix(corpo, corpo * 0.55, smoothstep(0.52, 0.46, l)) + p * smoothstep(0.72, 0.76, l) * 0.22;
	float r = smoothstep(0.62, 0.76, fr + (texture(ink_tex, v_wp.xy * 0.7 + v_wp.z).r - 0.5) * 0.18); r *= 1.0 - smoothstep(0.66, 0.84, abs(dot(normalize(cross(dFdx(v_wp), dFdy(v_wp))), vis)));      // pano que dobrou: a normal engana, mas o triângulo está de frente e não é beirada
	c = mix(c, b, r * 0.80 * smoothstep(0.0, 0.08, v_tr));
	float corre = 0.72 + 0.55 * texture(ink_tex, v_wp.xy * 0.22 + vec2(TIME * 0.05, -TIME * 0.09)).r; c += v * t.a * energia * corre;
	if (volume < 1.0) {                                                                     // ainda é um risco: tinta fresca e chapada, com a marca das cerdas
		float ce = texture(ink_tex, vec2(v_wp.x * 0.12, v_wp.y * 2.6)).r; vec3 fresca = b * mix(0.62, 1.08, smoothstep(0.35, 0.65, ce)); c = mix(c, fresca, 1.0 - smoothstep(0.15, 0.95, volume + (ce - 0.5) * 0.3));
	}
	c = mix(c, vec3(0.75, 0.95, 1.0), frente * 0.9); if (risca < 1.0) c = mix(c, b * 1.25 + 0.10, smoothstep(0.05, 0.0, falta));
	ALBEDO = mix(c, vec3(1.0), flash);
}
