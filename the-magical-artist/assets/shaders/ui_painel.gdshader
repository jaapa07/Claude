shader_type canvas_item;
// Painel da história: a pintura nasce de pinceladas sobre o papel e se move devagar. Quando é o jogador que pinta, ela aparece por onde o dedo passou.
uniform sampler2D ordem : filter_linear;
uniform sampler2D mapa : filter_linear, hint_default_black;   // por onde o dedo passou (FingerPaint)
uniform float pinta = 1.0;                 // 0 = papel, 1 = pintura inteira
uniform float some = 0.0;                  // 1 = apagado outra vez
uniform float esboco = 0.0;                // o lápis que espera a tinta
uniform float folha = 1.0;                 // a folha nova entra pela direita
uniform float brilho = 0.0;                // a tinta acende quando a pintura se completa
uniform vec4 janela = vec4(0.0, 0.0, 1.0, 1.0);   // recorte da pintura: x, y, largura, altura
uniform vec4 tom : source_color = vec4(1.0);
uniform float sepia = 0.0;
uniform vec4 papel : source_color = vec4(0.93, 0.87, 0.745, 1.0);
const vec3 L = vec3(0.299, 0.587, 0.114);
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	vec2 q = janela.xy + UV * janela.zw; vec3 c = texture(TEXTURE, q).rgb; float o = texture(ordem, UV * vec2(1.0, 0.92) + vec2(0.0, 0.04)).r; float l = dot(c, L);
	float risco = 0.0; if (esboco > 0.0) { risco = smoothstep(0.035, 0.20, abs(l - dot(texture(TEXTURE, q + vec2(0.0017, 0.0)).rgb, L)) + abs(l - dot(texture(TEXTURE, q + vec2(0.0, 0.0030)).rgb, L))) * 0.62 + smoothstep(0.42, 0.10, l) * 0.13; }
	c = mix(c, vec3(l) * vec3(1.06, 0.95, 0.78), sepia) * tom.rgb;
	float grao = n2(UV * vec2(46.0, 24.0)) * 0.62 + n2(UV * vec2(170.0, 88.0)) * 0.38; float d = texture(mapa, UV).r; float mao = smoothstep(0.36, 0.56, d + (grao - 0.5) * 0.62 * smoothstep(0.0, 0.2, d));
	float k = max(smoothstep(o - 0.05, o + 0.05, pinta * 1.12 - 0.06), mao); float m = smoothstep(o - 0.10, o + 0.10, some * 1.22 - 0.11); vec3 lapis = mix(papel.rgb, vec3(0.32, 0.30, 0.34), smoothstep(0.42, 0.10, l) * 0.55);
	vec2 v = UV * (1.0 - UV); c *= 0.62 + 0.38 * smoothstep(0.0, 0.20, v.x * v.y * 4.0);
	c = mix(c, c * 0.45 + vec3(0.02, 0.05, 0.26), 4.0 * mao * (1.0 - mao) * (1.0 - pinta) * 0.8);                      // beira molhada, como na aquarela
	vec3 base = mix(papel.rgb * (0.965 + 0.05 * grao), vec3(0.36, 0.34, 0.40), risco * esboco);
	COLOR = vec4(mix(base, mix(c, lapis, m), k) + brilho * vec3(0.55, 0.70, 0.95) * k, smoothstep(0.0, 0.03, folha * 1.35 - (1.0 - UV.x) - 0.3 * o));
}
