// Vinheta vermelha de dano / escurecimento de derrota (canvas, tela inteira).
shader_type canvas_item;
uniform vec4 cor : source_color = vec4(0.8, 0.0, 0.0, 1.0);
uniform float forca = 0.0;
void fragment() {
	float d = distance(UV, vec2(0.5));
	COLOR = vec4(cor.rgb, smoothstep(0.35, 0.85, d) * forca);
}
