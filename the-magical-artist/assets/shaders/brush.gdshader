shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
// Pincelada: miolo de tinta escura (ou luz), borda azul viva, cerdas secas no fim do traço.
// UV.x = metros ao longo do traço, UV.y = 0..1 na largura. COLOR.r = idade (0 novo, 1 sumiu), COLOR.g = pressão, COLOR.b = distância até a ponta (0..1)
#include "res://assets/shaders/ink.gdshaderinc"

uniform vec4 nucleo : source_color = vec4(0.035, 0.045, 0.16, 1.0);
uniform vec4 meio : source_color = vec4(0.10, 0.22, 0.95, 1.0);
uniform vec4 borda : source_color = vec4(0.45, 0.85, 1.0, 1.0);
uniform float brilho = 1.0;
uniform float forca : hint_range(0.0, 1.0) = 1.0;
uniform float cerdas = 0.55;       // quanto o traço falha como pincel seco
uniform float molhado = 1.0;       // 1 = tinta fresca, com borda acesa
uniform float esfria : hint_range(0.0, 1.0) = 0.0;      // o traço nasce em brasa e esfria até virar tinta
uniform vec4 frio : source_color = vec4(0.035, 0.06, 0.30, 1.0);

void fragment() {
	float v = UV.y * 2.0 - 1.0; float idade = COLOR.r; float press = COLOR.g; float ponta = COLOR.b;
	float fio = texture(ink_tex, vec2(UV.x * 0.085, UV.y * 0.55 + 0.13)).a;                       // cerdas compridas, no sentido do traço
	float fino = texture(ink_tex, vec2(UV.x * 0.16 + 0.4, UV.y * 1.7 + 0.31)).a;                  // cerdas finas
	float n = texture(ink_tex, vec2(UV.x * 0.55, UV.y * 0.5)).r; float grao = texture(ink_tex, UV * vec2(1.3, 0.7)).b;
	float beira = 1.0 - abs(v) - (n - 0.42) * 0.55 - (fio - 0.5) * 0.30;                          // contorno rasgado
	float tinta = 0.62 * fio + 0.38 * fino;                                                      // onde há tinta na cerda
	float seco = cerdas * (0.16 + 0.55 * (1.0 - press) + 0.30 * v * v) + idade * 0.95;            // o traço seca com a velocidade, na beira e com o tempo
	float corpo = smoothstep(0.02, 0.09, beira) * smoothstep(seco - 0.07, seco + 0.07, tinta + 0.08);
	float umido = smoothstep(0.55, 0.25, tinta) * 0.35 + smoothstep(0.30, 0.02, beira);           // azul onde a tinta é rala e na beira de baixo
	vec3 c = mix(nucleo.rgb, meio.rgb, clamp(umido * 0.95 + (grao - 0.5) * 0.18, 0.0, 1.0));
	float veio = smoothstep(0.045, 0.0, abs(v - 0.42 - (n - 0.45) * 0.55)) * smoothstep(0.35, 0.6, fino);   // um veio aceso corre por dentro
	float aceso = molhado * (1.0 - idade);
	c = mix(c, borda.rgb * brilho, clamp(veio * 0.9 + smoothstep(0.16, 0.03, beira) * step(0.0, v) * 0.85, 0.0, 1.0) * aceso);
	c = mix(c, borda.rgb * brilho * 1.2, smoothstep(0.30, 0.0, ponta) * 0.55 * aceso);
	c = mix(c, mix(meio.rgb, frio.rgb, smoothstep(0.26, 0.72, idade + (fino - 0.5) * 0.35)), smoothstep(0.03, 0.34, idade + (fio - 0.5) * 0.22) * esfria);
	ALBEDO = c;
	ALPHA = corpo * forca * nucleo.a;
}
