shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// Poça da tinta da raiva: pigmento grosso com a beirada em brasa. `azul` de 0 a 1 = quanto o pincel do Sakray já repintou, da esquerda para a direita.
#include "res://assets/shaders/ink.gdshaderinc"
uniform float azul : hint_range(0.0, 1.0) = 0.0;
uniform float semente = 0.0;
uniform float forca : hint_range(0.0, 1.0) = 1.0;
uniform float cresce : hint_range(0.0, 1.0) = 1.0;            // quanto a pincelada já se espalhou
uniform float larga = 1.0;                                    // comprimento / largura, para a mancha não esticar
uniform vec4 morna : source_color = vec4(0.88, 0.10, 0.055, 1.0);     // as línguas e as rachaduras
uniform vec4 quente : source_color = vec4(1.0, 0.36, 0.24, 1.0);      // a beirada: coral no vermelhão, laranja na brasa

void fragment() {
	vec2 uv = vec2(UV.x * larga, UV.y), p = UV * 2.0 - 1.0, s = vec2(semente * 0.37, semente * 0.61); float r = length(p), n = texture(ink_tex, uv * 0.55 + s).r, n2 = texture(ink_tex, uv * 1.7 + s.yx).r;
	float cor = r + (n - 0.5) * 0.62 + (n2 - 0.5) * 0.20;                                    // a borda irregular de uma pincelada molhada
	float ang = atan(p.y, p.x), raio = texture(ink_tex, vec2(ang * 0.42 + semente, 0.31)).r;
	cor -= smoothstep(0.60, 0.80, raio) * 0.24 * smoothstep(0.35, 0.8, r);                   // respingos para fora
	cor += smoothstep(cresce * 1.5 - 0.35, cresce * 1.5, UV.x + (n - 0.5) * 0.3) * step(cresce, 0.999);
	float dentro = smoothstep(0.70, 0.665, cor); if (dentro < 0.01) discard;
	float d = 0.70 - cor;                                                                    // distância da beirada
	float cerda = texture(ink_tex, vec2(UV.x * 0.22, UV.y * 5.5) + s).r;                     // riscos do pincel ao longo da poça
	float passa = azul * 1.5 - 0.25 + (texture(ink_tex, vec2(UV.x * 0.10, UV.y * 1.3) + s).r - 0.5) * 0.55 + (n2 - 0.5) * 0.12; float az = smoothstep(passa + 0.02, passa - 0.02, UV.x);
	// vermelho: crosta quase preta, rachaduras que respiram e a beirada de fogo
	float w1 = texture(ink_tex, UV * 0.95 + s + vec2(TIME * 0.010, -TIME * 0.014)).r, w2 = texture(ink_tex, UV * 1.25 - s + vec2(-TIME * 0.012, TIME * 0.008)).r;
	float veia = smoothstep(0.055, 0.0, abs(w1 - w2)), pulsa = 0.75 + 0.25 * sin(TIME * 2.4 + n * 9.0), beira = smoothstep(0.13, 0.02, d);
	float lingua = smoothstep(0.30, 0.02, d + (texture(ink_tex, UV * 2.2 + vec2(0.0, -TIME * 0.09)).r - 0.5) * 0.30);
	vec3 brasa = mix(vec3(0.040, 0.012, 0.022), morna.rgb * 0.34, smoothstep(0.35, 0.75, cerda) * 0.75);
	brasa = mix(brasa, morna.rgb, max(lingua * 0.85, veia * 0.9)); brasa = mix(brasa, quente.rgb, max(beira * 0.80, veia * veia * 0.8) * pulsa);
	// azul: a mesma poça, agora calma
	float onda = smoothstep(0.06, 0.0, abs(fract(r * 3.2 - TIME * 0.22 + n * 0.5) - 0.5) - 0.02) * smoothstep(0.05, 0.25, d);
	vec3 calma = mix(vec3(0.010, 0.018, 0.120), vec3(0.030, 0.110, 0.62), smoothstep(0.35, 0.75, cerda) * 0.8); calma = mix(calma, vec3(0.10, 0.42, 1.0), max(beira, onda * 0.55)); calma = mix(calma, vec3(0.62, 0.95, 1.0), smoothstep(0.045, 0.01, d) * 0.8);
	vec3 c = mix(brasa, calma, az);
	float frente = smoothstep(0.022, 0.0, abs(UV.x - passa)) * step(0.02, azul) * step(azul, 0.98); c = mix(c, vec3(0.80, 0.97, 1.0), frente * 0.9);     // onde o pincel está passando
	ALBEDO = c; ALPHA = dentro * forca;
}
