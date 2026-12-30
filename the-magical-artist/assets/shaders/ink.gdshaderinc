// Base do traço: papel, hachura, ruído de pincel e o mundo que perde e recupera a cor.
// ink_tex: r = mancha suave, g = hachura, b = grão do papel, a = pincel seco
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
global uniform float world_front;   // até este x o mundo já tem cor
global uniform vec4 aura;           // xyz = centro, w = raio da cor em volta do Sakray

global uniform sampler2D luz_folhas : repeat_enable, filter_linear_mipmap;
global uniform float rendilhado;    // quanto as copas filtram o sol nesta região (0 = céu aberto)

const vec3 PAPEL = vec3(0.93, 0.87, 0.745);
const vec3 TINTA = vec3(0.045, 0.05, 0.13);

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

global uniform float noite;         // 0 = dia, 1 = noite
global uniform mat4 luzes_a;        // até oito luzes acesas: cada coluna é xyz + raio (0 = nenhuma)
global uniform mat4 luzes_b;

// Quanto da luz das lanternas chega aqui: 0 = escuro, 1 = dentro do círculo. A beirada é de tinta, não de lâmpada.
float luz_da_noite(vec3 wp) {
	float n = (texture(ink_tex, wp.xz * 0.16 + wp.y * 0.11).r - 0.5) * 1.1, l = 0.0;
	for (int i = 0; i < 8; i++) {
		vec4 q = i < 4 ? luzes_a[i] : luzes_b[i - 4];
		if (q.w > 0.05) { float d = length((wp - q.xyz) * vec3(1.0, 0.72, 0.85)) + n; l = max(l, 0.62 * (1.0 - smoothstep(q.w - 0.12, q.w + 0.04, d)) + 0.38 * (1.0 - smoothstep(q.w * 0.25, q.w * 0.85, d))); }
	}
	return l;
}
// A mesma cor vista de noite: azul de lua no escuro, morna perto da luz. `ve` = quanto ainda se enxerga no escuro.
vec3 noturno(vec3 c, vec3 wp, float ve) {
	if (noite < 0.001) return c;
	vec3 lua = mix(vec3(lum(c)), c, 0.55) * vec3(0.24, 0.38, 0.86) * ve + vec3(0.004, 0.009, 0.034);
	return mix(c, mix(lua, c * vec3(1.12, 0.84, 0.50), luz_da_noite(wp)), noite);
}

// Sol que passa entre as folhas, descendo na direção da luz: 1 = sol, 0 = sombra de folha. No chão as manchas se alongam para ler bem na câmera baixa.
float sol_filtrado(vec3 wp, float deitado) {
	vec2 v = vec2(sin(TIME * 0.31 + wp.x * 0.05), cos(TIME * 0.23)) * 0.05;
	vec2 p = deitado > 0.6 ? vec2(wp.x - 0.549 * wp.y, (wp.z - 0.755 * wp.y) * 0.42) : vec2(wp.x - 0.727 * wp.z, wp.y - 1.324 * wp.z + 3.0);
	float a = texture(luz_folhas, (p + v) * 0.105).r, b = texture(luz_folhas, (p - v * 1.6) * 0.041 + 0.37).r;
	return 1.0 - rendilhado * (1.0 - smoothstep(0.12, 0.78, a * 0.68 + b * 0.46));
}

// 1 = com cor, 0 = apagado. A borda acompanha uma mancha de pincel.
float cor_do_mundo(vec3 wp, out float borda) {
	float n = texture(ink_tex, wp.xz * 0.045 + wp.y * 0.03).r + 0.16 * texture(ink_tex, wp.xy * vec2(0.13, 0.09)).a + 0.10 * texture(ink_tex, wp.xy * 0.31).r + 0.08;
	float d = wp.x - world_front + wp.y * 0.34 - wp.z * 0.10 + (n - 0.7) * 6.5;                  // a cor sobe pelas paredes
	float a = distance(wp, aura.xyz) - aura.w + (n - 0.7) * 2.2;
	float k = min(d, aura.w > 0.01 ? a : 1000.0);
	borda = (1.0 - smoothstep(0.0, 0.34, abs(k))) * step(k, 0.36);
	return 1.0 - smoothstep(-0.25, 0.25, k);
}

// Versão a lápis de uma cor: papel, com o escuro virando hachura.
vec3 a_lapis(vec3 c, vec2 uv, float sombra) {
	float l = lum(c);
	float h = texture(ink_tex, uv).g;
	float t = smoothstep(0.42, 0.10, l) * 0.55 + sombra * 0.40;
	float traco = smoothstep(1.0 - t, 1.12 - t, h);
	return mix(PAPEL * (0.94 + 0.08 * texture(ink_tex, uv * 0.7).b), vec3(0.34, 0.31, 0.36), traco * 0.62);
}
