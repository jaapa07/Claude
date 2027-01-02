shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_opaque;
// O que só a luz do traço dele mostra: fora dela, nem contorno. `casa` escolhe o desenho na folha de 4 x 2.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform vec2 casa = vec2(0.0);
uniform float fica = 0.0;           // 1 = já foi achado: continua de leve no escuro
uniform float sempre = 0.0;         // 1 = folha de papel (a casa vem no UV): no escuro fica de prata
uniform float treme = 0.0;
varying vec3 v_wp;
void vertex() {
	VERTEX.x += treme * (1.0 - UV.y) * sin(TIME * 1.7 + MODEL_MATRIX[3].x * 2.0) * 0.07;
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	vec4 t = texture(tex, (sempre > 0.5 ? UV : casa + clamp(UV, vec2(0.01), vec2(0.99))) * vec2(0.25, 0.5)); float k = luz_da_noite(v_wp);
	if (sempre > 0.5) { if (t.a < 0.5) discard; ALBEDO = mix(vec3(0.07, 0.17, 0.27) * (0.25 + lum(t.rgb)), t.rgb * 0.92, k) * escuro(); }
	else {
		float n = texture(ink_tex, v_wp.xy * 0.9).r; float v = max(k, fica * 0.8); k = max(k, fica * 0.42);
		if (t.a * smoothstep(n * 0.55, n * 0.55 + 0.14, v) < 0.42) discard;
		ALBEDO = t.rgb * mix(0.75, 1.15, k) * escuro();
	}
}
