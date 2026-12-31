shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Gotas de tinta que saltam de um golpe.
#include "res://assets/shaders/mundo.gdshaderinc"
// Todos os respingos da luta saem numa chamada: a matriz de cada gota guarda os números dela, não um lugar no mundo.
// coluna 0 = velocidade; coluna 1 = tamanho, vida e quando nasceu; coluna 2 = cor da beira; coluna 3 = de onde saltou. INSTANCE_CUSTOM = cor do miolo e um sorteio.
uniform float agora = 0.0;
uniform float peso = 11.0;
varying vec2 v_u;
varying flat vec4 v_n;
varying flat vec3 v_b;
void vertex() {
	vec3 v = MODEL_MATRIX[0].xyz, k = MODEL_MATRIX[1].xyz; float t = agora - k.z, vida = clamp(t / max(k.y, 0.001), 0.0, 1.0);
	vec3 p = MODEL_MATRIX[3].xyz + v * t * (1.0 - 0.28 * t) - vec3(0.0, 0.5 * peso * t * t, 0.0);
	vec3 vv = v - vec3(0.0, peso * t, 0.0);
	vec3 pv = (VIEW_MATRIX * vec4(p, 1.0)).xyz; vec2 d = (mat3(VIEW_MATRIX) * vv).xy; float l = length(d); d = l > 0.01 ? d / l : vec2(0.0, 1.0);
	float z = k.x * (1.0 - vida * vida);
	vec2 q = VERTEX.xy * 2.0; float est = 1.15 + min(l * 0.26, 2.4);
	pv.xy += (d * q.y * est + vec2(-d.y, d.x) * q.x) * z;
	v_u = q; v_n = INSTANCE_CUSTOM; v_b = MODEL_MATRIX[2].xyz;
	POSITION = PROJECTION_MATRIX * vec4(pv, 1.0);
}
void fragment() {
	float larg = 0.55 + 0.42 * smoothstep(-1.0, 0.6, v_u.y);
	float r = length(vec2(v_u.x / larg, v_u.y));
	if (r > 1.0) discard;
	ALBEDO = mix(v_n.rgb, v_b, smoothstep(0.55, 0.62, r * (0.75 + 0.5 * v_n.a) + v_u.y * 0.12));
}
