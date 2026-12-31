shader_type canvas_item;
render_mode unshaded;
// Acabamento leve (aparelhos lentos): cor de cinema, papel e vinheta, sem o brilho que escorre. As bordas continuam lisas: aqui a tela tem poucos pontos e o degrau aparece mais. Mesmos valores do pos_final.gdshader.
#include "res://assets/shaders/liso.gdshaderinc"
uniform float vinheta = 0.20;
uniform vec3 sombras : source_color = vec3(0.47, 0.46, 0.58);      // tom das sombras (0.5 = neutro)
uniform vec3 luzes : source_color = vec3(0.54, 0.51, 0.46);
uniform float contraste = 1.03;
uniform float saturacao = 1.05;
uniform float papel = 0.035;
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;

void fragment() {
	vec2 u = SCREEN_UV;
	vec3 c = liso(u, SCREEN_PIXEL_SIZE);
	float l = dot(c, vec3(0.30, 0.59, 0.11));
	c += (sombras - 0.5) * (1.0 - smoothstep(0.0, 0.55, l)) * 0.5 + (luzes - 0.5) * smoothstep(0.45, 1.0, l) * 0.5;
	c = mix(vec3(l), c, saturacao);
	c = (c - 0.5) * contraste + 0.5;
	vec2 q = (u - 0.5) * vec2(1.0, 0.92);
	c *= 1.0 - vinheta * smoothstep(0.16, 0.62, dot(q, q) * 1.7);
	vec2 p = FRAGCOORD.xy * SCREEN_PIXEL_SIZE.y;
	c *= 1.0 + (texture(ink_tex, p * 2.4).b - 0.5) * papel;
	COLOR = vec4(c, 1.0);
}
