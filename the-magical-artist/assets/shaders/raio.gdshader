shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;
// Raios de sol entre as copas. INSTANCE_CUSTOM: x = sorteio, y = força.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 sol_cor = vec3(1.0, 0.94, 0.80);
varying vec3 v_wp;
varying vec2 v_k;

void vertex() {
	vec3 c = MODEL_MATRIX[3].xyz; float lx = length(MODEL_MATRIX[0].xyz), ly = length(MODEL_MATRIX[1].xyz);
	vec3 ao_longo = normalize(vec3(0.401, 0.731, 0.10)), lado = normalize(cross(ao_longo, vec3(0.0, 0.0, 1.0)));
	float abre = mix(1.35, 0.75, UV.y < 0.5 ? 1.0 : 0.0);
	v_wp = c + ao_longo * VERTEX.y * ly + lado * VERTEX.x * lx * abre;
	v_k = INSTANCE_CUSTOM.xy;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(v_wp, 1.0);
}

void fragment() {
	float u = UV.x * 2.0 - 1.0, t = TIME * 0.05 + v_k.x * 17.0;
	float fio = texture(ink_tex, vec2(UV.x * 0.55 + v_k.x * 3.1 + t * 0.4, t * 0.3)).r * 0.6 + texture(ink_tex, vec2(UV.x * 1.6 + v_k.x, t * 0.5 + 0.3)).r * 0.4;
	float a = pow(1.0 - u * u, 2.0) * smoothstep(0.34, 0.74, fio) * smoothstep(0.0, 0.22, UV.y) * smoothstep(1.0, 0.45, UV.y);
	a *= v_k.y * (0.75 + 0.25 * sin(TIME * 0.5 + v_k.x * 40.0)) * rendilhado * escuro() * (1.0 - noite);
	float bd, cor = cor_do_mundo(v_wp, bd);
	a *= cor * smoothstep(3.0, 6.0, distance(v_wp, CAMERA_POSITION_WORLD));
	if (neblina.x > 0.001) a *= 1.0 - neblina_k(neblina_d(v_wp));
	ALBEDO = sol_cor * vec3(1.0, 0.86, 0.62) * a;
}
