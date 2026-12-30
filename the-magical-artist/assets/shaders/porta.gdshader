shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Porta de correr do castelo: duas folhas de papel aceso num quadro só. O desenho desbotado espera a mão do Sakray; o que ele pinta fica azul.
// desenhos (assets/environments/portas.png): R = tinta, G = ordem do pincel, B = espuma. Quem manda é scripts/world/slide_door.gd.
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D desenhos : filter_linear_mipmap, hint_default_black;
uniform float qual = 0.0;
uniform float aberta : hint_range(0.0, 1.0) = 0.0;
uniform float esboco = 0.0;              // o desenho desbotado: 0 = porta lisa
uniform float feito = 0.0;               // até onde o pincel chegou
uniform float brilho = 0.0;
uniform float mal = 0.0;                 // o roxo de quem vai sair por ela
uniform float gasto = 0.0;               // a pintura que já soltou o que tinha: a tinta fica, sem luz
const vec2 TAM = vec2(2.94, 2.62);
varying vec3 v_wp;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 u = UV; float lado = u.x < 0.5 ? -1.0 : 1.0; u.x -= lado * aberta * 0.47;                      // a folha entra atrás da parede
	if (lado < 0.0 ? UV.x > 0.5 - aberta * 0.47 : UV.x < 0.5 + aberta * 0.47) discard;
	vec2 m = u * TAM; float ch = TAM.y - m.y; vec2 f = vec2(mod(m.x, TAM.x * 0.5), ch);                 // dentro de uma folha, em metros
	vec4 n = texture(ink_tex, m * 0.31 + qual * 0.17); vec3 c = mix(vec3(1.0, 0.945, 0.80), vec3(0.94, 0.83, 0.60), smoothstep(0.3, 0.8, n.r) * 0.5 + 0.35 * smoothstep(1.0, 0.0, u.y) * 0.5);
	c *= 0.93 + 0.12 * smoothstep(0.0, 0.8, 1.0 - abs(u.x - 0.5)); c = mix(c, vec3(0.93, 0.70, 0.32), smoothstep(0.62, 0.30, ch + 0.25 * n.r) * 0.75);   // nuvem de ouro no pé
	vec3 roxo = mix(vec3(0.42, 0.12, 0.86), vec3(0.14, 0.03, 0.34), smoothstep(0.35, 0.75, texture(ink_tex, m * 0.45 + vec2(0.0, TIME * 0.12)).r)); c = mix(c, roxo, mal * (0.55 + 0.35 * smoothstep(0.9, 0.0, length((u - vec2(0.5, 0.45)) * vec2(1.0, 0.8)))));
	vec4 t = texture(desenhos, vec2((qual + clamp(u.x, 0.004, 0.996)) / 3.0, u.y)); float pronto = smoothstep(t.g - 0.015, t.g + 0.015, feito) * step(0.001, feito), h = textureLod(desenhos, vec2((qual + clamp(u.x, 0.01, 0.99)) / 3.0, u.y), 3.0).r;
	float cinza = t.r * (1.0 - pronto) * esboco * (0.42 + 0.30 * step(0.42, n.a)) + smoothstep(0.12, 0.45, h) * smoothstep(0.92, 0.55, h) * esboco * (1.0 - pronto) * 0.35; c = mix(c, vec3(0.45, 0.42, 0.50), clamp(cinza, 0.0, 0.8));
	vec3 az = mix(vec3(0.05, 0.16, 0.62), vec3(0.12, 0.42, 1.0), smoothstep(0.25, 0.8, texture(ink_tex, m * vec2(0.4, 1.3)).a)); az = mix(az, vec3(0.80, 0.94, 1.0), t.b); az = mix(az, vec3(0.16, 0.22, 0.46), gasto * 0.7);
	c = mix(c, az * (1.0 + 0.9 * brilho), t.r * pronto); c += vec3(0.20, 0.50, 1.0) * h * pronto * (0.25 + 0.9 * brilho) * (1.0 - gasto) * (1.0 - t.r);
	float q = min(f.x, TAM.x * 0.5 - f.x), arm = 1.0 - smoothstep(0.050, 0.058, min(q, min(f.y, TAM.y - f.y))); c = mix(c, vec3(0.30, 0.055, 0.075) * (0.8 + 0.5 * n.a), arm);
	float rodape = 1.0 - smoothstep(0.30, 0.308, f.y); c = mix(c, vec3(0.20, 0.075, 0.085) * (0.8 + 0.6 * texture(ink_tex, vec2(m.x * 0.12, m.y * 2.0)).a), rodape * (1.0 - arm));
	float px = lado < 0.0 ? TAM.x * 0.5 - 0.17 : 0.17; float pu = length(f - vec2(px, 1.02)); c = mix(c, vec3(0.05, 0.04, 0.10), 1.0 - smoothstep(0.066, 0.074, pu)); c = mix(c, vec3(0.80, 0.58, 0.24), (1.0 - smoothstep(0.046, 0.054, pu)));
	float borda; float cor = cor_do_mundo(v_wp, borda); c = mix(a_lapis(c, v_wp.xy * 0.4, 0.0), c, cor); ALBEDO = c * (1.0 - 0.25 * aberta);
}
