shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled;
// Contorno de pincel do corpo da raiva: acompanha o nascer, o azul que sobe e o derreter.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform float largura = 2.2;
uniform vec4 cor : source_color = vec4(0.72, 0.07, 0.05, 1.0);
varying vec3 v_wp;
varying vec3 v_dir;
varying float v_h;

void vertex() {
	vec3 f = INV_VIEW_MATRIX[2].xyz, w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_h = (w.y - pivo.y) / alto; w = no_mundo(w, COLOR.b, TIME, f); v_wp = w; v_dir = INV_VIEW_MATRIX[0].xyz;
	vec4 clip = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0); vec3 nv = mat3(VIEW_MATRIX) * mat3(MODEL_MATRIX) * NORMAL; vec2 d = normalize((PROJECTION_MATRIX * vec4(nv, 0.0)).xy + vec2(1e-5));
	float n = textureLod(ink_tex, w.xy * 0.23 + w.z * 0.1, 0.0).r, px = largura * mix(0.12, 1.0, COLOR.g) * (0.62 + 0.76 * n) * clamp(15.0 / clip.w, 0.35, 1.6) * VIEWPORT_SIZE.y / 1080.0 * (1.0 - derrete);
	px = max(px, min(px * clamp(2160.0 / VIEWPORT_SIZE.y - 1.0, 1.0, 2.6), 1.0));            // em tela pequena o traço fino não some entre os pixels
	clip.xy += d / VIEWPORT_SIZE * 2.0 * px * clip.w; vec4 tras = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w - f * (0.012 + (1.0 - volume) * 0.05), 1.0); clip.z = tras.z / tras.w * clip.w; POSITION = clip;
}
void fragment() {
	if (risca < 1.0 && risca * 1.12 - ordem(v_wp, v_dir) < 0.0) discard;
	float az = azul > 0.0 ? smoothstep(0.0, 0.03, azul * 1.35 - 0.10 - v_h) : 0.0; ALBEDO = mix(cor.rgb, vec3(0.10, 0.32, 1.0), az);
}
