// Balanço leve de copas e capim com o vento (a base do sprite, em y = 0, fica parada).
shader_type canvas_item;
uniform float force = 0.02;
void vertex() {
	float ph = MODEL_MATRIX[3].x * 0.013 + MODEL_MATRIX[3].y * 0.007;
	VERTEX.x += VERTEX.y * force * (sin(TIME * 1.3 + ph) + 0.5 * sin(TIME * 2.9 + ph * 2.0));
}
