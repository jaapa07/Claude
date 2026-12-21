// Bolha do Escudo Arcano: borda fresnel, faixas hexagonais e varredura subindo.
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;

uniform vec4 cor : source_color = vec4(0.71, 0.55, 1.0, 1.0);
uniform float opacidade = 1.0;
varying vec3 p_local;

void vertex() {
	p_local = VERTEX;
}

float hex(vec2 p) {
	p.x *= 1.1547;
	p.y += mod(floor(p.x), 2.0) * 0.5;
	p = abs(fract(p) - 0.5);
	return abs(max(p.x * 1.5 + p.y, p.y * 2.0) - 1.0);
}

void fragment() {
	float f = pow(1.0 - abs(dot(NORMAL, VIEW)), 2.2);
	vec2 uv = vec2(atan(p_local.z, p_local.x) * 1.6, p_local.y * 2.2 + TIME * 0.25);
	float h = smoothstep(0.12, 0.0, hex(uv * 2.0));
	float varre = smoothstep(0.85, 1.0, fract(p_local.y * 0.6 - TIME * 0.6));
	ALBEDO = cor.rgb * (1.1 + f * 2.2 + h);
	ALPHA = clamp((f * 1.1 + h * (0.25 + f) * 0.6 + varre * 0.25 + 0.04) * opacidade, 0.0, 1.0);
}
