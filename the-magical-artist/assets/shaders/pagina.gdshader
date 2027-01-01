shader_type spatial;
render_mode unshaded, cull_back;
// Página do livro: mostra um dos desenhos do atlas (4 x 3). O traço acende quando a página é escolhida e sai do papel quando o desenho ganha vida.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D paginas : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D paginas2 : source_color, filter_linear_mipmap_anisotropic;     // 12 em diante (4 colunas, e tantas linhas quantas o arquivo tiver)
uniform float qual = 0.0;
uniform float acende : hint_range(0.0, 1.0) = 0.0;     // luz que nasce no traço
uniform float vazia : hint_range(0.0, 1.0) = 0.0;      // o desenho saiu da página

void fragment() {
	float q = floor(qual + 0.5); vec2 c = vec2(mod(q, 4.0), floor(q / 4.0)); vec2 uv = (c + clamp(UV, 0.004, 0.996)) / vec2(4.0, 3.0);
	vec3 t = q > 11.5 ? texture(paginas2, vec2(uv.x, (uv.y - 1.0) * 3.0 / floor(float(textureSize(paginas2, 0).y) / float(textureSize(paginas2, 0).x) / 0.34375 + 0.5))).rgb : texture(paginas, uv).rgb; vec3 papel = vec3(0.95, 0.89, 0.75);
	float traco = smoothstep(0.10, 0.42, papel.b - t.b * 0.35 - lum(t) * 0.55) * smoothstep(-0.05, 0.12, t.b - t.r + 0.10);
	float sai = smoothstep(vazia * 1.3 - 0.15, vazia * 1.3 + 0.15, 1.0 - UV.y + (texture(ink_tex, UV * 0.8).r - 0.5) * 0.35);
	t = mix(papel * (0.94 + 0.08 * texture(ink_tex, UV).b), t, mix(1.0, sai, step(0.001, vazia) * traco));
	float onda = 0.75 + 0.35 * sin(TIME * 9.0 - UV.y * 9.0 + UV.x * 3.0);
	vec3 luz = mix(vec3(0.30, 0.62, 1.0), vec3(0.92, 0.99, 1.0), clamp(acende * onda, 0.0, 1.0));
	t = mix(t, luz, traco * acende * 0.95); t += vec3(0.30, 0.52, 0.78) * acende * (0.30 + 0.25 * texture(ink_tex, UV * 0.6 + vec2(0.0, -TIME * 0.25)).r) * (1.0 - traco * 0.5);
	ALBEDO = t * mix(1.0, 0.72, smoothstep(0.30, 0.0, COLOR.r));
}
