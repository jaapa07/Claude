shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
// Uma pegada: fraca no chão, acesa por onde o traço já passou. `feito` corre no sentido do traço (eixo 0 = da esquerda para a direita, 1 = do calcanhar para os dedos, 2 = de cima para baixo).
uniform sampler2D desenho : source_color, filter_linear_mipmap, repeat_disable;
uniform float feito : hint_range(-0.2, 1.3) = -0.2;
uniform float eixo = 1.0;
uniform float fraca : hint_range(0.0, 1.0) = 0.0;       // o quanto se vê antes de pintar
uniform float brilho = 1.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform vec4 cor : source_color = vec4(0.10, 0.36, 1.0, 1.0);
uniform vec4 luz : source_color = vec4(0.80, 0.96, 1.0, 1.0);
uniform vec4 lapis : source_color = vec4(0.20, 0.17, 0.34, 1.0);

void fragment() {
	float a = texture(desenho, UV).a, d = eixo < 0.5 ? UV.x : (eixo < 1.5 ? 1.0 - UV.y : UV.y);
	float ja = smoothstep(feito + 0.03, feito - 0.05, d), beira = smoothstep(0.10, 0.0, abs(d - feito)) * step(0.0, feito) * step(feito, 1.05);
	float dentro = smoothstep(0.30, 0.95, a), pulsa = 0.5 + 0.5 * sin(TIME * 2.6);
	float risco = 0.55 + 0.45 * step(0.42, fract((UV.x + UV.y) * 15.0));                                  // o que falta é só hachura de lápis
	vec3 tinta = mix(luz.rgb, cor.rgb, dentro * 0.72); tinta = mix(tinta, vec3(1.0), beira * 0.8);
	ALBEDO = mix(lapis.rgb, tinta * brilho, ja);
	ALPHA = clamp(mix(a * fraca * risco * (0.86 + 0.14 * pulsa), min(a * 1.25, 1.0), ja) + beira * a, 0.0, 1.0) * (1.0 - some);
}
