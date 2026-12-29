shader_type canvas_item;
render_mode unshaded;
// Acabamento da imagem: brilho que escorre das luzes, cor de cinema, papel e vinheta.
uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_linear_mipmap;
uniform float brilho = 0.55;
uniform float corte = 0.74;
uniform float vinheta = 0.20;
uniform vec3 sombras : source_color = vec3(0.47, 0.46, 0.58);      // tom das sombras (0.5 = neutro)
uniform vec3 luzes : source_color = vec3(0.54, 0.51, 0.46);
uniform float contraste = 1.03;
uniform float saturacao = 1.05;
uniform float papel = 0.035;
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;

vec3 claro(vec3 c) { float l = max(c.r, max(c.g, c.b)); return c * smoothstep(corte, 1.0, l); }

void fragment() {
	vec2 u = SCREEN_UV;
	vec3 c = textureLod(tela, u, 0.0).rgb;
	vec3 b = claro(textureLod(tela, u, 2.0).rgb) * 0.30 + claro(textureLod(tela, u, 3.5).rgb) * 0.34 + claro(textureLod(tela, u, 5.0).rgb) * 0.36;
	c = 1.0 - (1.0 - c) * (1.0 - clamp(b * brilho, 0.0, 1.0));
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
