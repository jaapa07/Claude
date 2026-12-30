shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
// Traço-guia: setas de luz que correm no sentido da pincelada, um cometa que mostra o caminho e um anel que chama o dedo.
// UV.x = metros ao longo do traço, UV.y = 0..1 na largura.
#include "res://assets/shaders/ink.gdshaderinc"

uniform float total = 1.0;
uniform float feito = 0.0;                    // até onde a tinta já passou
uniform float cometa = -9.0;
uniform float anel : hint_range(0.0, 1.0) = 1.0;
uniform float mostra : hint_range(0.0, 1.0) = 0.0;
uniform float larg = 0.32;                    // largura da fita, em metros
uniform vec4 cor : source_color = vec4(0.07, 0.25, 0.95, 1.0);
uniform vec4 luz : source_color = vec4(0.50, 0.88, 1.0, 1.0);

void fragment() {
	float s = UV.x, v = UV.y * 2.0 - 1.0, meio = larg * 0.5, m = abs(v) * meio;
	float falta = smoothstep(feito - 0.02, feito + 0.10 * larg / 0.32, s) * smoothstep(total + 0.05 * larg, total - 0.10 * larg, s);
	float f = fract((s + m * 1.0 - TIME * larg * 1.5) / (larg * 0.62));                                          // setas
	float seta = smoothstep(0.0, 0.09, f) * smoothstep(0.58, 0.47, f) * smoothstep(0.30, 0.22, abs(v));
	float halo = pow(max(1.0 - abs(v), 0.0), 2.2) * 0.38;
	float d = (cometa - s) / larg, cauda = smoothstep(-0.10, 0.02, d) * smoothstep(3.2, 0.0, d) * falta;
	float cab = smoothstep(0.16 + 0.42 * cauda * cauda, 0.0, abs(v)) * cauda;
	float r = length(vec2(s - feito, m)) / meio, k = fract(TIME * 0.85), pulso = 0.0;                                // anel que se abre onde o dedo deve ir
	pulso = smoothstep(0.13, 0.03, abs(r - 0.22 - 0.72 * k)) * (1.0 - k) + smoothstep(0.30, 0.18, r);
	float a = max((seta * 0.85 + halo) * falta, cab), b = pulso * anel;
	vec3 c = mix(cor.rgb, luz.rgb, clamp(max(cab * 1.3, b * 0.85), 0.0, 1.0)); c = mix(c, vec3(1.0), clamp(cab * cab + smoothstep(0.24, 0.10, r) * anel, 0.0, 1.0) * 0.85);
	ALBEDO = c;
	ALPHA = clamp(max(a, b), 0.0, 1.0) * mostra;
}
