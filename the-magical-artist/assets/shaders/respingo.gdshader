shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Gotas de tinta que saltam de um golpe. INSTANCE_CUSTOM = sorteios de cada gota.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 nucleo : source_color = vec3(0.03, 0.04, 0.16);
uniform vec3 borda : source_color = vec3(0.16, 0.42, 1.0);
uniform vec3 dir = vec3(0.0, 1.0, 0.0);
uniform float t = 0.0;
uniform float dur = 0.6;
uniform float forca = 5.0;
uniform float tam = 0.13;
uniform float peso = 11.0;
uniform float abre = 0.75;
varying vec2 v_u;
varying float v_k;
void vertex() {
	vec4 s = INSTANCE_CUSTOM; float a = s.x * 6.2832, c = s.y * 2.0 - 1.0, r = sqrt(1.0 - c * c);
	vec3 e = vec3(cos(a) * r, c, sin(a) * r);
	vec3 v = normalize(dir * (1.0 - abre) + e * abre + vec3(0.0, 0.25, 0.0)) * forca * (0.35 + 0.9 * s.z);
	float vida = clamp(t / (dur * (0.55 + 0.45 * s.w)), 0.0, 1.0);
	vec3 p = MODEL_MATRIX[3].xyz + v * t * (1.0 - 0.28 * t) - vec3(0.0, 0.5 * peso * t * t, 0.0);
	vec3 vv = v - vec3(0.0, peso * t, 0.0);
	vec3 pv = (VIEW_MATRIX * vec4(p, 1.0)).xyz; vec2 d = (mat3(VIEW_MATRIX) * vv).xy; float l = length(d); d = l > 0.01 ? d / l : vec2(0.0, 1.0);
	float z = tam * (0.35 + 1.1 * s.w * s.w) * (1.0 - vida * vida);
	vec2 q = VERTEX.xy * 2.0; float est = 1.15 + min(l * 0.26, 2.4);
	pv.xy += (d * q.y * est + vec2(-d.y, d.x) * q.x) * z;
	v_u = q; v_k = s.z;
	POSITION = PROJECTION_MATRIX * vec4(pv, 1.0);
}
void fragment() {
	float larg = 0.55 + 0.42 * smoothstep(-1.0, 0.6, v_u.y);
	float r = length(vec2(v_u.x / larg, v_u.y));
	if (r > 1.0) discard;
	ALBEDO = mix(nucleo, borda, smoothstep(0.55, 0.62, r * (0.75 + 0.5 * v_k) + v_u.y * 0.12));
}
