shader_type spatial;
render_mode unshaded, cull_back;
// O Escultor inteiro (modelo pintado pelo autor): a mesma tinta do corpo (nasce, leva azul, derrete e pisca junto), com a luz macia dos moradores, porque a câmera chega perto.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_white;
uniform sampler2D tex_po : source_color, filter_linear_mipmap, hint_default_black;            // onde o pó de gelo fica na pele
uniform float po : hint_range(0.0, 1.0) = 0.0;                                                // 0 = rosto limpo, 1 = o pó pegou
uniform vec4 plano : source_color = vec4(0.30, 0.03, 0.05, 1.0);
uniform vec4 borda : source_color = vec4(0.84, 0.10, 0.06, 1.0);
uniform vec4 veio : source_color = vec4(0.50, 0.05, 0.03, 1.0);
uniform float energia = 1.0;
uniform float acende : hint_range(0.0, 1.0) = 0.0;                                            // 1 no corpo: o alfa da folha é o gelo do cajado e do martelo
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec3 luz = vec3(-0.25, 0.62, 0.75);
varying vec3 v_wp;
varying vec3 v_n;
varying vec3 v_dir;
varying float v_ao;
varying float v_h;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_h = (w.y - pivo.y) / alto; w = no_mundo(w, COLOR.b, TIME, INV_VIEW_MATRIX[2].xyz);
	v_wp = w; v_ao = COLOR.r; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); v_dir = INV_VIEW_MATRIX[0].xyz; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	float falta = 1.0; if (risca < 1.0) { falta = risca * 1.12 - ordem(v_wp, v_dir); if (falta < 0.0) discard; }
	vec4 t = texture(tex, UV); vec3 corpo = t.rgb, vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp), nn = normalize(v_n); float fr = 1.0 - max(dot(nn, vis), 0.0), l = dot(nn, normalize(luz)) * 0.5 + 0.5; float az = 0.0, frente = 0.0;
	if (po > 0.0) {                                                                          // o pó pousado: neve clara com a sombra azulada logo abaixo
		float q = texture(tex_po, UV).r, s = texture(tex_po, UV - vec2(-0.002, 0.007)).r, k = 1.06 - po * 0.75; corpo = mix(corpo, corpo * vec3(0.66, 0.74, 0.95), smoothstep(1.0 - po, k, s) * step(0.02, s)); corpo = mix(corpo, vec3(1.0), smoothstep(1.0 - po, k, q) * step(0.02, q));
	}
	if (azul > 0.0) {
		float s = azul * 1.35 - 0.10 - v_h + (texture(ink_tex, vec2(v_wp.x * 0.9 + v_wp.z, v_wp.y * 0.16)).r - 0.5) * 0.42; az = smoothstep(0.0, 0.03, s); frente = smoothstep(0.07, 0.0, abs(s)); corpo = mix(corpo, mix(vec3(0.010, 0.016, 0.075), vec3(0.055, 0.20, 0.95), smoothstep(0.12, 0.85, max(corpo.r, corpo.g))), az);
	}
	vec3 c = corpo * mix(vec3(0.80, 0.78, 0.90), vec3(1.0), smoothstep(0.16, 0.44, l)) * mix(vec3(0.62, 0.56, 0.74), vec3(1.0), smoothstep(0.45, 0.95, v_ao));
	c = mix(c, mix(borda.rgb, vec3(0.13, 0.33, 1.0), az), smoothstep(0.78, 0.92, fr) * 0.35);
	c += mix(veio.rgb, vec3(0.30, 0.70, 1.0), az) * max(t.a - 0.094, 0.0) * 1.104 * acende * energia;
	c = mix(c, vec3(0.10, 0.52, 1.0), smoothstep(0.115, 0.15, t.a) * acende * clamp((energia - 1.0) * 0.5, 0.0, 1.0) * 0.72);       // no aviso do golpe, o cajado e o martelo ficam azuis
	if (volume < 1.0) { float ce = texture(ink_tex, vec2(v_wp.x * 0.12, v_wp.y * 2.6)).r; c = mix(c, borda.rgb * mix(0.62, 1.08, smoothstep(0.35, 0.65, ce)), 1.0 - smoothstep(0.15, 0.95, volume + (ce - 0.5) * 0.3)); }
	c = mix(c, vec3(0.75, 0.95, 1.0), frente * 0.9); if (risca < 1.0) c = mix(c, borda.rgb * 1.25 + 0.10, smoothstep(0.05, 0.0, falta));
	ALBEDO = mix(c * mix(vec3(0.86, 0.86, 0.88), vec3(0.95), acende), vec3(1.0), flash);
}
