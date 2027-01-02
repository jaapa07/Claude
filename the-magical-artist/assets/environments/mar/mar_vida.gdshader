shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Tudo o que se mexe sozinho no mar, calculado só nos vértices. que: 0 = cardume, 1 = alga, 2 = grãos de luz que sobem, 3 = fio de areia que cai do teto.
#include "res://assets/environments/mar/mar.gdshaderinc"
uniform int que = 0;
uniform vec3 cor : source_color = vec3(0.05, 0.10, 0.40);
uniform vec3 borda : source_color = vec3(0.25, 0.62, 1.0);
varying vec3 v_wp;
varying float v_f;
void vertex() {
	vec4 q = INSTANCE_CUSTOM; vec3 o = MODEL_MATRIX[3].xyz, w;
	if (que == 0) {
		float a = TIME * q.z + q.x * 6.283; vec3 cen = o + vec3(cos(a) * q.y, sin(a * 2.0) * q.y * 0.10, sin(a) * q.y * 0.34), t = normalize(vec3(-sin(a), cos(a * 2.0) * 0.20, cos(a) * 0.34)) * sign(q.z);
		vec3 cima = vec3(0.0, 1.0, 0.0), lado = normalize(cross(cima, t)); float e = length(MODEL_MATRIX[0].xyz), rabo = smoothstep(0.1, -0.5, VERTEX.x);
		w = cen + (t * VERTEX.x + cima * VERTEX.y + lado * (VERTEX.z + sin(TIME * 9.0 + q.x * 40.0 + VERTEX.x * 4.0) * 0.14 * rabo)) * e; v_f = UV.y;
	} else if (que == 1) {
		w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float h = UV.y; w.x += (sin(TIME * 1.1 + q.x * 6.3 + h * 2.6) * 0.42 + 0.2) * h * h * q.y; w.z += cos(TIME * 0.9 + q.x * 9.0 + h * 2.0) * 0.18 * h * q.y; v_f = h;
	} else if (que == 2) {
		vec3 cam = INV_VIEW_MATRIX[3].xyz; vec3 b = o; b.y += TIME * (0.25 + q.x * 0.5); b.x += sin(TIME * 0.7 + q.x * 30.0) * 0.4; vec3 cx = vec3(22.0, 13.0, 1.0); b.xy = cam.xy + (fract((b.xy - cam.xy) / cx.xy + 0.5) - 0.5) * cx.xy;
		w = b + (INV_VIEW_MATRIX[0].xyz * VERTEX.x + INV_VIEW_MATRIX[1].xyz * VERTEX.y) * (0.5 + q.x); v_f = 0.0;
	} else { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; w.x += sin(w.y * 0.9 + TIME) * 0.06; v_f = UV.y; }
	v_wp = w; NORMAL = vec3(0.0, 0.0, 1.0); POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	vec3 cam = INV_VIEW_MATRIX[3].xyz; vec3 c = que == 0 ? mix(cor, borda, smoothstep(0.55, 0.95, v_f)) : (que == 1 ? mix(cor * 0.45, borda, v_f * v_f * 0.8 + smoothstep(0.30, 0.48, abs(UV.x - 0.5)) * 0.35) : borda);
	if (que == 2) { float r = length(UV - 0.5); if (r > 0.5) discard; c = mix(vec3(0.75, 0.95, 1.0), borda, smoothstep(0.15, 0.5, r)); }
	if (que == 3) { float g = texture(ink_tex, vec2(UV.x * 0.9 + v_wp.x * 0.37, UV.y * 0.55 - TIME * 0.25)).r; if (g < 0.46 + 0.22 * v_f + 0.5 * pow(abs(UV.x - 0.5) * 2.0, 2.0)) discard; }
	ALBEDO = mix(c, agua(cam, v_wp), nevoa_mar(cam, v_wp));
}
