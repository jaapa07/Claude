// Barra de vida das criaturas: sempre de frente, esvazia da direita para a esquerda, com o dano recente em claro.
shader_type spatial;
render_mode unshaded, depth_test_disabled, cull_disabled, shadows_disabled, fog_disabled;
uniform float vida = 1.0;
uniform float recente = 1.0;
uniform vec4 cor : source_color = vec4(0.82, 0.1, 0.08, 1.0);
const vec2 TAM = vec2(1.54, 0.17);

void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
}

void fragment() {
	vec2 p = (UV - 0.5) * TAM;
	vec2 q = abs(p) - (TAM * 0.5 - TAM.y * 0.5);
	float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - TAM.y * 0.5;
	float x = (UV.x - 0.02) / 0.96;
	vec3 c = vec3(0.03, 0.03, 0.08);
	if (d < -0.018) {
		c = x < vida ? cor.rgb * (1.15 - UV.y * 0.5) : (x < recente ? vec3(1.0, 0.85, 0.6) : c);
	}
	ALBEDO = c;
	ALPHA = (1.0 - smoothstep(-0.006, 0.0, d)) * 0.95;
}
