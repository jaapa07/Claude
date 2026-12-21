// Filetes de água da fonte e da cachoeira: textura rolando ao longo do comprimento, aditiva suave.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix;

uniform sampler2D textura : source_color, filter_linear_mipmap, repeat_enable;
uniform vec4 cor : source_color = vec4(0.75, 0.92, 1.0, 1.0);
uniform float velocidade = 1.2;

void fragment() {
	vec4 t = texture(textura, UV + vec2(0.0, -TIME * velocidade));
	ALBEDO = cor.rgb * (0.85 + t.rgb * 0.5);
	ALPHA = clamp(t.a * cor.a * 0.9 + 0.15, 0.0, 1.0);
}
