shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, depth_test_disabled, shadows_disabled, blend_add;
// Clarão redondo virado para a câmera: faz o papel do brilho que vaza da luz.
uniform vec4 cor : source_color = vec4(0.35, 0.65, 1.0, 1.0);
uniform float forca = 1.0;
uniform float raios = 0.0;
uniform bool billboard = true;

void vertex() {
	if (billboard) { float e = length(MODEL_MATRIX[0].xyz); MODELVIEW_MATRIX = VIEW_MATRIX * mat4(vec4(normalize(INV_VIEW_MATRIX[0].xyz) * e, 0.0), vec4(normalize(INV_VIEW_MATRIX[1].xyz) * e, 0.0), vec4(normalize(INV_VIEW_MATRIX[2].xyz) * e, 0.0), MODEL_MATRIX[3]); }
}

void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p); float a = atan(p.y, p.x); float g = pow(max(1.0 - r, 0.0), 2.2) + 0.55 * pow(max(1.0 - r * 2.2, 0.0), 2.0);
	g += raios * pow(max(1.0 - r, 0.0), 1.5) * (pow(abs(sin(a * 4.0 + TIME * 0.5)), 14.0) * 0.55 + pow(abs(sin(a * 7.0 - TIME * 0.8)), 22.0) * 0.4);
	ALBEDO = mix(cor.rgb, vec3(1.0), clamp(g * g * 0.8, 0.0, 1.0)) * g * forca; ALPHA = 1.0;
}
