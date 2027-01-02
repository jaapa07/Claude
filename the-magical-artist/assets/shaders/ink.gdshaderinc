// Base do traço: papel, hachura, ruído de pincel e o mundo que perde e recupera a cor.
// ink_tex: r = mancha suave, g = hachura, b = grão do papel, a = pincel seco
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
global uniform float world_front;   // até este x o mundo já tem cor; 10000 + x = tem cor DEPOIS de x, e o branco vem atrás
global uniform vec4 aura;           // xyz = centro, w = raio da cor em volta do Sakray

global uniform sampler2D luz_folhas : repeat_enable, filter_linear_mipmap;
global uniform float rendilhado;    // quanto as copas filtram o sol nesta região (0 = céu aberto)

const vec3 PAPEL = vec3(0.93, 0.87, 0.745);
const vec3 TINTA = vec3(0.045, 0.05, 0.13);

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

global uniform float noite;         // 0 = dia, 1 = noite
global uniform mat4 luzes_a;        // até oito luzes acesas: cada coluna é xyz + raio (0 = nenhuma)
global uniform mat4 luzes_b;

global uniform vec4 luz_cor;        // a cor que as lanternas dão ao que iluminam (muda na festa do capítulo 4)

// Quanto da luz das lanternas chega aqui: 0 = escuro, 1 = dentro do círculo. A beirada é de tinta, não de lâmpada.
// As acesas vêm primeiro na lista. A mancha da beirada só é lida perto de alguma: quase toda a noite sai daqui sem ler textura.
float luz_da_noite(vec3 wp) {
	vec2 u = wp.xz * 0.16 + wp.y * 0.11; float n = 0.0, l = 0.0; bool leu = false;
	for (int i = 0; i < 8; i++) {
		vec4 q = i < 4 ? luzes_a[i] : luzes_b[i - 4];
		if (q.w <= 0.05) break;
		vec3 v = (wp - q.xyz) * vec3(1.0, 0.72, 0.85); float r = q.w + 0.60, dd = dot(v, v);
		if (dd > r * r) continue;
		if (!leu) { leu = true; n = (texture(ink_tex, u).r - 0.5) * 1.1; }
		float d = sqrt(dd) + n; l = max(l, 0.62 * (1.0 - smoothstep(q.w - 0.12, q.w + 0.04, d)) + 0.38 * (1.0 - smoothstep(q.w * 0.25, q.w * 0.85, d)));
	}
	return l;
}
// Abaixo de 0,8 (a festa do capítulo 4 pulsa até 0,9), luz_cor.w clareia o escuro ("luar" no arquivo da fase: o porão do capítulo 14, para se ler ao sol).
// O Abismo (mundo 4): luz_cor.w = 2. Fora da luz o mundo é papel preto, e o que era risco escuro vira risco de prata.
vec3 papel_preto(vec3 c) {
	float l = lum(c), risco = smoothstep(0.095, 0.016, l), meio = smoothstep(0.05, 0.60, l);
	return vec3(0.007, 0.010, 0.030) + mix(vec3(0.012, 0.038, 0.094), vec3(0.070, 0.205, 0.330), meio) + vec3(0.27, 0.62, 0.88) * risco * 0.95;
}
// A mesma cor vista de noite: azul de lua no escuro, morna perto da luz. `ve` = quanto ainda se enxerga no escuro.
vec3 noturno_com(vec3 c, float luz, float ve) {
	if (noite < 0.001) return c;
	vec3 lua = luz_cor.w > 1.5 ? papel_preto(c) * ve : mix(vec3(lum(c)), c, 0.55) * vec3(0.24, 0.38, 0.86) * ve * (1.0 + 3.3333 * max(0.8 - luz_cor.w, 0.0)) + vec3(0.004, 0.009, 0.034);
	return mix(c, mix(lua, c * luz_cor.rgb, luz), noite);
}
float luz_se_noite(vec3 wp) { return noite < 0.001 ? 0.0 : luz_da_noite(wp); }
vec3 noturno(vec3 c, vec3 wp, float ve) { return noturno_com(c, luz_se_noite(wp), ve); }

// Sol que passa entre as folhas, descendo na direção da luz: 1 = sol, 0 = sombra de folha. No chão as manchas se alongam para ler bem na câmera baixa.
float sol_filtrado(vec3 wp, float deitado) {
	if (rendilhado < 0.001) return 1.0;
	vec2 v = vec2(sin(TIME * 0.31 + wp.x * 0.05), cos(TIME * 0.23)) * 0.05;
	vec2 p = deitado > 0.6 ? vec2(wp.x - 0.549 * wp.y, (wp.z - 0.755 * wp.y) * 0.42) : vec2(wp.x - 0.727 * wp.z, wp.y - 1.324 * wp.z + 3.0);
	float a = texture(luz_folhas, (p + v) * 0.105).r, b = texture(luz_folhas, (p - v * 1.6) * 0.041 + 0.37).r;
	return 1.0 - rendilhado * (1.0 - smoothstep(0.12, 0.78, a * 0.68 + b * 0.46));
}

// 1 = com cor, 0 = apagado. A borda acompanha uma mancha de pincel.
float cor_do_mundo(vec3 wp, out float borda) {
	float d = (world_front > 5000.0 ? world_front - 10000.0 - wp.x : wp.x - world_front) + wp.y * 0.34 - wp.z * 0.10;                  // a cor sobe pelas paredes
	float a = aura.w > 0.01 ? distance(wp, aura.xyz) - aura.w : 1000.0;
	borda = 0.0;                                   // longe da borda a mancha não muda nada: quase todo ponto da tela sai daqui sem ler textura
	if (d < -4.55 || a < -1.80) return 1.0;
	if (d > 4.45 && a > 1.80) return 0.0;
	float n = texture(ink_tex, wp.xz * 0.045 + wp.y * 0.03).r + 0.16 * texture(ink_tex, wp.xy * vec2(0.13, 0.09)).a + 0.10 * texture(ink_tex, wp.xy * 0.31).r + 0.08;
	float k = min(d + (n - 0.7) * 6.5, a + (n - 0.7) * 2.2);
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

// ---- a neblina branca do capítulo 3: mundo por pintar (scripts/world/fog_light.gd). Com força 0 nada disto é calculado.
global uniform vec4 neblina;        // força, x onde começa, x onde termina, quantas aberturas
global uniform mat4 neblina_a;      // até oito aberturas: cada coluna é xyz + raio
global uniform mat4 neblina_b;
global uniform mat4 neblina_c;      // coluna 0 = Sakray; as outras, seis trechos do caminho já andado (de, até)

float _abre(vec4 q, vec3 wp) { vec3 v = (wp - q.xyz) * vec3(1.0, 0.8, 0.8); v.z *= v.z > 0.0 ? 0.45 : 1.0; return length(v) - q.w; }
float _trecho(vec2 t, vec3 wp) { vec2 q = vec2(max(t.x - wp.x, wp.x - t.y), (-wp.z - 4.2) * 0.8); return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0); }
// Metros para dentro da neblina: negativo = lugar aberto.
float neblina_d(vec3 wp) {
	float d = min((wp.x - neblina.y) * 0.45, (neblina.z - wp.x) * 0.45);
	if (neblina_c[0].w > 0.05) d = min(d, _abre(neblina_c[0], wp));
	int n = int(neblina.w + 0.5);
	for (int i = 0; i < n; i++) d = min(d, _abre(i < 4 ? neblina_a[i] : neblina_b[i - 4], wp));
	for (int i = 1; i < 4; i++) d = min(d, min(_trecho(neblina_c[i].xy, wp), _trecho(neblina_c[i].zw, wp)));
	return d + (texture(ink_tex, wp.xy * 0.055 + vec2(wp.z * 0.045 + TIME * 0.006, 0.0)).r - 0.5) * 3.4;
}
// Quanto a neblina cobre: 0 = nada, 1 = tudo.
float neblina_k(float d) { return smoothstep(-0.7, 1.5, d) * neblina.x; }
// A cor da neblina ali, com o traço de tinta que ainda se vê (0..1): perto ele é firme, longe some no branco.
vec3 na_neblina(vec3 wp, float d, float traco) {
	float n = texture(ink_tex, vec2(wp.x * 0.030 - TIME * 0.007, wp.y * 0.075 + wp.z * 0.02)).r * 0.6 + texture(ink_tex, wp.xy * 0.13 + wp.z * 0.03).r * 0.4;
	vec3 b = mix(vec3(0.56, 0.65, 0.74), vec3(0.80, 0.835, 0.86), smoothstep(0.26, 0.62, n));
	return mix(b, vec3(0.045, 0.060, 0.155), traco * mix(0.86, 0.07, smoothstep(0.0, 15.0, d)));
}
