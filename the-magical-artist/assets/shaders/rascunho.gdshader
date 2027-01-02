shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Um desenho da Eira, vivo (capítulo 16): a folha amassada, a linha de nanquim, o traço que falta (pontilhado, ou já pintado) e a cor que entra quando ele fica pronto.
// A folha assets/story/rascunhos.png guarda os oito: r = distância até a linha, g = cor, b = onde o traço novo está, a = distância até ele. Em lote, INSTANCE_CUSTOM = (célula, feito, cor, fase).
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D folha : filter_linear, repeat_disable;
uniform float cela = 0.0;
uniform float tam = 1.1;
uniform float amassado = 0.3;                  // 0 = folha lisa, 1 = bola de papel
uniform float feito = 0.0;                     // quanto do traço que falta já foi pintado
uniform float cheio = 0.0;                     // 1 = a cor entrou
uniform float chama = 0.0;                     // o pontilhado pulsa: é a hora de terminar
uniform float vivo = 1.0;
uniform float flash = 0.0;
uniform vec3 cor = vec3(0.8, 0.5, 0.3);
uniform vec3 tinta = vec3(0.10, 0.25, 0.82);
varying vec3 v_l;
varying vec4 v_q;
varying vec3 v_w;
const vec3 TOM[8] = vec3[8](vec3(0.79, 0.54, 0.29), vec3(0.44, 0.50, 0.66), vec3(0.89, 0.40, 0.24), vec3(0.85, 0.65, 0.71), vec3(0.37, 0.63, 0.35), vec3(0.56, 0.42, 0.82), vec3(0.31, 0.60, 0.55), vec3(0.91, 0.65, 0.23));
void vertex() {
	vec2 u = UV * 2.0 - 1.0; vec3 r = COLOR.rgb * 2.0 - 1.0; float lote = INSTANCE_CUSTOM.x; v_q = lote > 0.0 ? vec4(lote - 1.0, INSTANCE_CUSTOM.y, INSTANCE_CUSTOM.z, INSTANCE_CUSTOM.w) : vec4(cela, feito, cheio, 0.0);
	float a = lote > 0.0 ? 0.05 : amassado; vec3 p = vec3(u.x, -u.y, 0.0) * 0.5; p += r * vec3(0.05, 0.05, 0.16) * min(a, 0.6); p.z += sin(TIME * (lote > 0.0 ? 1.7 : 7.0) + u.x * 2.4 + u.y * 1.3 + v_q.w * 20.0) * 0.045 * vivo * (1.0 - a);
	vec3 b = normalize(vec3(u.x, -u.y, r.z + 0.001)) * (0.20 + 0.05 * r.x); p = mix(p, b, smoothstep(0.45, 1.0, a)); VERTEX = p * tam; v_l = VERTEX; v_w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	float cl = floor(v_q.x + 0.5); vec2 q = (UV + vec2(mod(cl, 4.0), floor(cl / 4.0))) / vec2(4.0, 2.0); vec4 t = texture(folha, q); vec3 n = normalize(cross(dFdx(v_l), dFdy(v_l))); float luz = 0.84 + 0.20 * clamp(dot(n, normalize(vec3(0.5, 0.8, 0.6))) * sign(n.z + 0.0001), -0.6, 1.0);
	vec3 papel = vec3(0.965, 0.915, 0.80); float borda = max(abs(UV.x - 0.5), abs(UV.y - 0.5)); papel *= 1.0 - 0.22 * smoothstep(0.465, 0.5, borda); vec3 c = papel;
	vec3 tom = v_q.w > 0.0 ? TOM[int(v_q.x + 0.5)] : cor; float mancha = texture(ink_tex, UV * 0.9 + v_q.x * 0.13).r; float corpo = smoothstep(0.62, 0.88, t.g); float novo = smoothstep(0.30, 0.48, t.g) * (1.0 - corpo);
	float entra = smoothstep(0.0, 0.25, v_q.z * 1.3 - mancha * 0.3 - (1.0 - UV.y) * 0.2); c = mix(c, tom * (0.82 + 0.34 * mancha), max(corpo, novo * step(0.99, v_q.y)) * entra * 0.90);
	c = mix(c, vec3(0.13, 0.09, 0.20), smoothstep(0.44, 0.56, t.r));
	float ja = step(t.b, v_q.y - 0.001), linha = smoothstep(0.44, 0.56, t.a); c = mix(c, tinta, linha * ja);
	float ponto = smoothstep(0.30, 0.42, abs(fract(t.b * 15.0) - 0.5) * 2.0 * 0.6); c = mix(c, mix(vec3(0.55, 0.62, 0.80), vec3(0.16, 0.50, 1.0), chama), linha * (1.0 - ja) * ponto * (0.45 + 0.55 * chama * (0.6 + 0.4 * sin(TIME * 7.0))));
	float ne = ar(v_w); c *= luz; c = mix(c, nevoa.rgb, ne * 0.6) * escuro(); ALBEDO = pow(c, vec3(2.2)) + vec3(flash * 0.7);
}
