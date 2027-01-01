shader_type spatial;
render_mode unshaded;
// O que há debaixo do chão que sumiu: camadas de papel rasgado e, mais fundo, a tinta de ninguém. v_h = metros abaixo da beira.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform float topo = 0.0;
varying vec3 v_wp;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float h = topo - v_wp.y, n = texture(ink_tex, v_wp.xy * vec2(0.16, 0.30)).r - 0.5; float camada = h * 5.5 + n * 1.5, f = fract(camada);
	vec3 c = mix(PAPEL, PAPEL * vec3(0.74, 0.70, 0.80), smoothstep(0.0, 0.85, f)) * (1.0 - 0.45 * smoothstep(0.10, 0.0, f));
	c = mix(c, vec3(0.13, 0.085, 0.30), smoothstep(0.25, 1.15, h + n * 0.5)); float fio = smoothstep(0.80, 0.96, texture(ink_tex, v_wp.xy * 0.22 + vec2(0.0, TIME * 0.03)).g) * smoothstep(0.4, 1.0, h);
	c += vec3(0.42, 0.26, 0.95) * fio * 0.35; ALBEDO = pow(c * escuro(), vec3(1.0));
}
