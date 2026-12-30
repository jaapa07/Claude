shader_type spatial;
render_mode unshaded, cull_back;
// A máscara do rosto: madeira pintada que racha. A rachadura abre pelo caminho guardado no alfa; passado o limite, as duas metades se soltam e caem.
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_white;
uniform float racha : hint_range(0.0, 1.0) = 0.0;
uniform float cai = 0.0;                                     // segundos desde que ela partiu
uniform float chao = -9.0;                                   // altura do chão no mundo
uniform vec4 borda : source_color = vec4(0.6, 0.4, 1.0, 1.0);
uniform float energia = 1.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform float vulto : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float contorno = 0.0;
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);
varying vec3 v_wp;
varying vec3 v_n;
varying float v_ao;

void vertex() {
	vec3 v = VERTEX, n = NORMAL; float s = COLOR.b > 0.5 ? 1.0 : -1.0;
	if (cai > 0.0) { float a = s * cai * 3.4, b = cai * 2.2 * (s > 0.0 ? 1.0 : 1.35); mat3 m = mat3(vec3(cos(a), sin(a), 0.0), vec3(-sin(a), cos(a), 0.0), vec3(0.0, 0.0, 1.0)) * mat3(vec3(1.0, 0.0, 0.0), vec3(0.0, cos(b), sin(b)), vec3(0.0, -sin(b), cos(b))); v = m * (v - vec3(s * 0.045, 0.0, 0.0)) + vec3(s * 0.045, 0.0, 0.0); n = m * n; }
	vec3 w = (MODEL_MATRIX * vec4(v, 1.0)).xyz; if (cai > 0.0) { vec3 x = normalize(MODEL_MATRIX[0].xyz), z = normalize(MODEL_MATRIX[2].xyz); w += (x * s * 0.75 + z * 0.95) * cai + vec3(0.0, 1.1 * cai - 6.5 * cai * cai, 0.0); w.y = max(w.y, chao + 0.02 + 0.10 * (w.y - floor(w.y))); }
	v_wp = w; v_n = normalize(mat3(MODEL_MATRIX) * n); v_ao = COLOR.r; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	vec4 t = texture(tex, UV); t.a = max(t.a - 0.094, 0.0) * 1.104; float viz = racha > 0.0 ? max(textureLod(tex, UV, 3.0).a - 0.094, 0.0) * 1.104 : 0.0; vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp), n = normalize(v_n); float l = dot(n, normalize(luz)) * 0.5 + 0.5, fr = 1.0 - max(dot(n, vis), 0.0), nz = texture(ink_tex, v_wp.xy * 0.9).r;
	if (some > 0.0 && nz - some * 1.1 + 0.05 < 0.0) discard;
	vec3 c = t.rgb * mix(vec3(0.70, 0.64, 0.86), vec3(1.06), smoothstep(0.44, 0.52, l)); c = mix(c, borda.rgb, smoothstep(0.70, 0.84, fr) * 0.75);
	float r = racha > 0.0 ? smoothstep(1.0 - racha, 1.06 - racha, t.a) * step(0.10, t.a) : 0.0, perto = viz * smoothstep(0.0, 0.3, racha) * smoothstep(0.75 - racha, 1.0 - racha, viz * 3.0);
	c = mix(c, borda.rgb * 0.8, clamp(perto * 1.6, 0.0, 0.55)); c = mix(c, mix(vec3(0.03, 0.02, 0.06), borda.rgb * 1.5, 0.45 + 0.35 * sin(TIME * 5.0 + v_wp.y * 9.0)), r);
	c = mix(c, borda.rgb * mix(0.35, 1.0, lum(t.rgb)), vulto * 0.45); ALBEDO = mix(c, vec3(1.0), flash);
}
