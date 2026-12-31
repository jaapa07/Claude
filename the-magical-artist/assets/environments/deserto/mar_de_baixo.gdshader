shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// O mar de tinta por baixo da duna, visto em corte (capítulo 11). UV.y = metros abaixo da areia; x é o do mundo.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform float a = 0.0;                         // bocas
uniform float b = 20.0;
uniform float fundo = 7.0;
uniform float acende = 0.0;                    // a luz entra quando ele abre a areia
uniform vec3 ele = vec3(0.0);                  // onde ele está: a tinta brilha em volta
uniform vec3 rasa : source_color = vec3(0.16, 0.66, 0.90);
uniform vec3 meia : source_color = vec3(0.06, 0.27, 0.72);
uniform vec3 funda : source_color = vec3(0.025, 0.055, 0.26);
varying vec3 v_wp;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
float onda(vec2 p) { return texture(ink_tex, p).r; }
void fragment() {
	float x = v_wp.x, d = UV.y; vec2 p = vec2(x, d); float n = onda(p * vec2(0.07, 0.11)) - 0.5, n2 = onda(p * vec2(0.21, 0.33) + 0.3) - 0.5;
	// a forma do braço de mar: teto de areia, fundo de dunas, pontas redondas e duas bocas
	float m = (a + b) * 0.5, meio = (b - a) * 0.5; float u = abs(x - m) / meio; float chao = fundo - 0.55 * sin(x * 0.9) - 0.25 * sin(x * 2.3) - n * 0.8;
	float boca = min(abs(x - a - 1.6), abs(x - b + 1.6)); float teto = mix(-0.5, 1.15 + n * 0.7, smoothstep(0.9, 1.9, boca));
	float lado = (1.0 - u) * meio + 0.8 * sin(d * 0.8) + n * 1.2 - 0.2 * d; float dentro = min(min(d - teto, chao - d), lado);
	// a água: três azuis, raios que descem das bocas, reflexos que dançam e silhuetas ao longe
	float f = clamp(d / fundo, 0.0, 1.0); vec3 agua = mix(rasa, meia, smoothstep(0.0, 0.42, f)); agua = mix(agua, funda, smoothstep(0.34, 1.0, f));
	float raio = smoothstep(0.56, 0.80, onda(vec2((x + d * 0.42) * 0.10 + TIME * 0.006, 0.2))) * (1.0 - smoothstep(0.1, 0.95, f)); agua += vec3(0.30, 0.46, 0.42) * raio * 0.55;
	float ca = onda(p * 0.16 + vec2(TIME * 0.021, TIME * 0.013)), cb = onda(p * 0.19 - vec2(TIME * 0.017, TIME * 0.019) + 0.4); agua += vec3(0.42, 0.75, 0.90) * smoothstep(0.045, 0.0, abs(ca - cb)) * (0.42 - 0.34 * f);
	float vulto = smoothstep(0.0, 0.25, d - chao + 2.4 * onda(vec2(x * 0.045, 0.7)) + 0.9 * step(0.62, onda(vec2(floor(x * 0.55) * 0.19, 0.3)))); agua = mix(agua, funda * 0.75, vulto * 0.55);
	agua += vec3(0.18, 0.42, 0.62) * exp(-dot(v_wp.xy - ele.xy, v_wp.xy - ele.xy) * 0.20) * 0.55; agua *= mix(0.12, 1.0, acende);
	// a areia em corte: camadas de papel e areia, mais escura para o fundo
	float cam = d * 1.15 + 0.35 * sin(x * 0.35) + n * 1.3; vec3 areia_ = mix(vec3(0.80, 0.55, 0.33), vec3(0.46, 0.27, 0.27), smoothstep(0.0, 9.0, d)); areia_ *= 0.88 + 0.16 * step(0.5, fract(cam)) + n2 * 0.22; areia_ = mix(areia_, vec3(0.93, 0.80, 0.58), (1.0 - smoothstep(0.02, 0.09, abs(fract(cam * 0.5) - 0.5))) * 0.35);
	vec3 c = mix(areia_, agua, smoothstep(0.0, 0.05, dentro));
	c = mix(c, vec3(0.05, 0.05, 0.16), (1.0 - smoothstep(0.02, 0.10, abs(dentro))) * 0.85);      // o contorno de nanquim
	c += vec3(0.35, 0.75, 1.0) * smoothstep(0.42, 0.05, dentro) * step(0.05, dentro) * 0.45 * acende;
	ALBEDO = pow(c, vec3(2.2)) ;
}
