// Base do traço: papel, hachura, ruído de pincel e o mundo que perde e recupera a cor.
// ink_tex: r = mancha suave, g = hachura, b = grão do papel, a = pincel seco
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
global uniform float world_front;   // até este x o mundo já tem cor
global uniform vec4 aura;           // xyz = centro, w = raio da cor em volta do Sakray

const vec3 PAPEL = vec3(0.93, 0.87, 0.745);
const vec3 TINTA = vec3(0.045, 0.05, 0.13);

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// 1 = com cor, 0 = apagado. A borda acompanha uma mancha de pincel.
float cor_do_mundo(vec3 wp, out float borda) {
	float n = texture(ink_tex, wp.xz * 0.045 + wp.y * 0.03).r + 0.45 * texture(ink_tex, wp.xy * 0.13).a;
	float d = wp.x - world_front + (n - 0.7) * 9.0;
	float a = distance(wp, aura.xyz) - aura.w + (n - 0.7) * 2.2;
	float k = min(d, aura.w > 0.01 ? a : 1000.0);
	borda = (1.0 - smoothstep(0.0, 0.55, abs(k))) * step(k, 0.6);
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
