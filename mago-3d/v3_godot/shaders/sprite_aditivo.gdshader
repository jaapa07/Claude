// Billboard aditivo para os sprites de magia do kit (sempre de frente para a câmera, com giro e escala).
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;

uniform sampler2D textura : source_color, filter_linear_mipmap;
uniform vec4 tint : source_color = vec4(1.0);
uniform float opacidade = 1.0;
uniform float giro = 0.0;
uniform float brilho = 0.95;

void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	float esc = length(MODEL_MATRIX[0].xyz);
	float c = cos(giro), s = sin(giro);
	VERTEX.xy = mat2(vec2(c, s), vec2(-s, c)) * VERTEX.xy * esc;
}

void fragment() {
	vec4 t = texture(textura, UV);
	ALBEDO = t.rgb * tint.rgb * brilho;
	ALPHA = t.a * opacidade;
}
