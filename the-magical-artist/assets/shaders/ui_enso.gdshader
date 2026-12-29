shader_type canvas_item;
// Círculo de um traço só: enche na ordem em que o pincel passou.
uniform float valor = 1.0;
uniform vec4 cor : source_color = vec4(0.6, 0.85, 1.0, 1.0);
uniform vec4 vazio : source_color = vec4(0.05, 0.06, 0.13, 0.55);
uniform float pulso = 0.0;
void fragment() {
	vec4 t = texture(TEXTURE, UV); float k = smoothstep(0.012, -0.012, t.r - valor) * step(0.001, valor); vec4 c = mix(vazio, cor, k); c.rgb += pulso * k * 0.35 * (0.5 + 0.5 * sin(TIME * 7.0 + t.r * 12.0)); COLOR = vec4(c.rgb, c.a * t.a * COLOR.a);
}
