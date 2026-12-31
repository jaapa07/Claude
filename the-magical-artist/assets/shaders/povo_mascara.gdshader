shader_type spatial;
render_mode unshaded, cull_disabled;
// As máscaras do povo: as cinco estão na malha e só a de cada um aparece. COLOR.b = qual, em quintos.
#include "res://assets/shaders/mascara.gdshaderinc"
#include "res://assets/shaders/povo_ossos.gdshaderinc"
uniform float some : hint_range(0.0, 1.0) = 0.0;
varying vec3 v_wp; varying vec3 v_n;
void vertex() {
	mat4 o = osso(CUSTOM0, CUSTOM1, INSTANCE_CUSTOM); float k = floor(COLOR.b * 5.0 + 0.5);
	VERTEX = abs(k - INSTANCE_CUSTOM.z) < 0.5 ? (o * vec4(VERTEX, 1.0)).xyz : vec3(0.0, -90.0, 0.0); v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize(mat3(MODEL_MATRIX) * mat3(o) * NORMAL);
}
void fragment() {
	if (some > 0.001 && texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4 - some * 1.08 + 0.04 < 0.0) discard;
	vec3 c = texture(quadros_mascara, UV).rgb; vec3 n = FRONT_FACING ? normalize(v_n) : -normalize(v_n); c *= mix(vec3(0.62, 0.58, 0.82), vec3(1.05), smoothstep(0.50, 0.58, dot(n, normalize(vec3(-0.45, 0.72, 0.62))) * 0.5 + 0.5));
	if (!FRONT_FACING) c = vec3(0.035, 0.020, 0.075);
	float claro = luz_se_noite(v_wp); ALBEDO = mix(c, mix(c * vec3(0.52, 0.60, 1.0) + vec3(0.01, 0.012, 0.05), c * luz_cor.rgb, claro), noite);
}
