// Pássaros e borboletas: duas asas (x > 0 e x < 0) que batem.
shader_type spatial;
render_mode cull_disabled, shadows_disabled, specular_disabled;
uniform vec4 cor : source_color = vec4(0.16, 0.18, 0.28, 1.0);
uniform float ritmo = 6.0;
void vertex() {
	float fase = NODE_POSITION_WORLD.x * 0.7 + NODE_POSITION_WORLD.z * 0.4; // cada um bate num tempo
	VERTEX.y += abs(VERTEX.x) * (0.25 + 0.75 * sin(TIME * ritmo + fase));
}
void fragment() {
	ALBEDO = cor.rgb;
	EMISSION = cor.rgb * 0.25;
	ROUGHNESS = 1.0;
}
