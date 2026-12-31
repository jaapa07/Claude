shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, depth_test_disabled, shadows_disabled, blend_add;
// Os clarões de uma luta, todos num lote só (InkFx). O desenho é o de clarao.gdshader; a matriz de cada um não é um lugar no mundo, são os números dele:
// coluna 0 = tamanho, duração e quando nasceu; coluna 1 = força e raios; coluna 3 = onde.
uniform vec4 cor : source_color = vec4(0.35, 0.65, 1.0, 1.0);
uniform float agora = 0.0;
varying flat vec2 v_f;
void vertex() {
	vec3 a = MODEL_MATRIX[0].xyz, b = MODEL_MATRIX[1].xyz; float u = clamp((agora - a.z) / max(a.y, 0.001), 0.0, 1.0);
	float e = u >= 1.0 ? 0.0 : a.x * (0.7 + 0.5 * u); v_f = vec2(b.x * (1.0 - u) * (1.0 - u), b.y);
	vec3 pv = (VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.0)).xyz; pv.xy += VERTEX.xy * e;
	POSITION = PROJECTION_MATRIX * vec4(pv, 1.0);
}
void fragment() {
	vec2 p = UV * 2.0 - 1.0; float r = length(p); float a = atan(p.y, p.x); float g = pow(max(1.0 - r, 0.0), 2.2) + 0.55 * pow(max(1.0 - r * 2.2, 0.0), 2.0);
	g += v_f.y * pow(max(1.0 - r, 0.0), 1.5) * (pow(abs(sin(a * 4.0 + TIME * 0.5)), 14.0) * 0.55 + pow(abs(sin(a * 7.0 - TIME * 0.8)), 22.0) * 0.4);
	ALBEDO = mix(cor.rgb, vec3(1.0), clamp(g * g * 0.8, 0.0, 1.0)) * g * v_f.x; ALPHA = 1.0;
}
