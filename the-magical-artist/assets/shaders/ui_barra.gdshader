shader_type canvas_item;
// Barra de pincel: o traço enche até `valor`, com a ponta em cerdas; atrás dele fica, por um instante, o que se perdeu.
uniform float valor = 1.0;
uniform float atras = 1.0;
uniform vec4 cor_a : source_color = vec4(0.8, 0.2, 0.17, 1.0);
uniform vec4 cor_b : source_color = vec4(1.0, 0.45, 0.30, 1.0);
uniform vec4 perda : source_color = vec4(1.0, 0.93, 0.80, 0.9);
uniform float clarao = 0.0;
uniform vec2 trecho = vec2(0.012, 0.965);   // onde o traço começa e termina na textura
float acaso(float n) { return fract(sin(n * 91.7) * 43758.5); }
void fragment() {
	float a = texture(TEXTURE, UV).a; float f = (acaso(floor(UV.y * 17.0)) - 0.5) * 0.020 + (acaso(floor(UV.y * 5.0) + 7.0) - 0.5) * 0.014;
	float x = (UV.x - trecho.x) / (trecho.y - trecho.x); float cheio = smoothstep(0.005, -0.005, x - valor + f * step(valor, 0.995)); float velho = smoothstep(0.005, -0.005, x - atras + f);
	vec3 c = mix(cor_a.rgb, cor_b.rgb, smoothstep(0.75, 0.12, UV.y) * 0.75 + 0.15 * smoothstep(valor - 0.10, valor, x)); c = mix(c, vec3(1.0), clarao * 0.7);
	float k = max(cheio, velho * perda.a); COLOR = vec4(mix(perda.rgb, c, cheio), a * k * COLOR.a);
}
