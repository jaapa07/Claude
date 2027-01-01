shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// O gelo em volta do Sincelo: opaco, claro nas quinas. "derrete" afina e escorre, "racha" abre fendas brancas, "cresce" faz nascer de baixo para cima.
#include "res://assets/shaders/mundo.gdshaderinc"
#include "res://assets/environments/gelo/gelo.gdshaderinc"
uniform float derrete = 0.0;
uniform float racha = 0.0;
uniform float cresce = 1.0;
varying vec3 v_p;
varying vec3 v_n;
void vertex() { v_p = VERTEX; v_n = NORMAL; VERTEX -= NORMAL * (0.045 * derrete + 0.10 * (1.0 - smoothstep(0.0, 0.25, cresce * 2.3 - VERTEX.y))); VERTEX.y -= 0.05 * derrete * (0.5 + 0.5 * sin(VERTEX.x * 31.0 + VERTEX.z * 27.0)); }
void fragment() {
	if (v_p.y > cresce * 2.3) discard;
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0), r = texture(ink_tex, v_p.xy * 0.55 + v_p.z * 0.3).r;
	vec3 c = cor_do_gelo(v_p * 2.2 + vec3(0.0, 1.4, 0.0), v_n, fr); c = mix(c, vec3(0.98), smoothstep(0.20 * racha, 0.0, abs(r - 0.48)) * step(0.01, racha));
	c = mix(c, vec3(0.62, 0.86, 1.0), derrete * 0.45); ALBEDO = c; EMISSION = c * (0.16 + 0.35 * fr * fr); ROUGHNESS = 1.0;
}
void light() { DIFFUSE_LIGHT += mix(vec3(0.62, 0.70, 0.95), vec3(1.0), smoothstep(0.42, 0.56, dot(NORMAL, LIGHT) * 0.5 + 0.5)) * clamp(ATTENUATION, 0.35, 1.0) * LIGHT_COLOR / PI; }
