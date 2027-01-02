shader_type spatial;
render_mode unshaded, shadows_disabled, cull_disabled;
// A água do degelo (capítulo 27): gelada, turva, com placas de gelo miúdo e fios de espuma. Um material só para os lagos parados, para a enxurrada que desce a ladeira e para o mar do porto.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform float hora = 0.0;
uniform float preso = 0.0;         // 1 = ainda é gelo (o mar do porto antes de a onda soltar)
uniform float corre = 0.0;         // 1 = enxurrada: a altura segue a ladeira e para em `frente`
uniform float frente = 0.0;
uniform float alto = 1.3;
uniform float quente = 0.0;        // o calor vermelho que se espalha a partir de `foco`
uniform vec4 foco = vec4(0.0);     // x, z, raio, força
uniform float raso = 0.0;          // 1 = poça: dá para ver a neve do fundo
uniform float tinta = 0.0;         // 1 = a água virou tinta (o fim do mundo 3)
uniform vec2 perfil[20];
uniform int pontos = 0;
varying vec3 v_wp;
varying float v_d;
varying float v_h;
float chao(float x) { float y = perfil[0].y; for (int i = 1; i < pontos; i++) { if (x >= perfil[i - 1].x) { y = mix(perfil[i - 1].y, perfil[i].y, clamp((x - perfil[i - 1].x) / max(perfil[i].x - perfil[i - 1].x, 0.001), 0.0, 1.0)); } } return y; }
float onda(vec2 p, float t) { return sin(p.x * 0.9 + t * 1.3 + sin(p.y * 0.7 + t * 0.6)) * 0.5 + sin(p.x * 0.37 - p.y * 0.8 + t * 0.9) * 0.5; }
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float solto = 1.0 - preso; v_h = onda(w.xz, hora); v_d = 50.0;
	if (corre > 0.5) {
		float beira = frente + 0.50 * sin(w.z * 0.9 + hora * 3.0) + 0.22 * sin(w.z * 2.1 - hora * 4.0) - 0.02 * w.z * w.z; v_d = beira - w.x;
		float s = smoothstep(-0.05, 0.75, v_d), crista = exp(-(v_d - 1.3) * (v_d - 1.3) / 1.44), mexe = 0.07 * sin(v_d * 1.7 - hora * 5.0) + 0.05 * sin(w.z * 2.0 + v_d * 1.6 - hora * 6.0);
		w.y = chao(w.x) - 0.1 + (0.1 + alto * (0.58 + mexe)) * s + alto * (0.50 + 0.10 * sin(w.z * 1.7 + hora * 2.0)) * crista; w.y = mix(w.y, chao(w.x) - 0.3, smoothstep(5.0, 6.4, w.z)); v_h = crista;
	} else { w.y += (v_h * 0.055 + 0.05 * smoothstep(-8.0, -30.0, w.z) * v_h) * solto; }
	v_wp = w; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	float t = hora * (1.0 - preso); vec2 vai = corre > 0.5 ? vec2(-hora * 0.55, 0.0) : vec2(t * 0.02, t * 0.012); vec2 p = v_wp.xz * vec2(0.085, 0.13) + vai; float longe = smoothstep(-8.0, -42.0, v_wp.z);
	vec2 d = vec2(texture(ink_tex, p * 0.8).r, texture(ink_tex, p * 1.1 + 0.37 - vai * 0.4).r) - 0.5; float n = texture(ink_tex, p * 0.9 + d * 0.35).r, m = texture(ink_tex, p * 2.1 + d * 0.5).r;
	vec3 agua = mix(vec3(0.045, 0.185, 0.360), vec3(0.150, 0.430, 0.600), smoothstep(0.30, 0.72, n + 0.12 * v_h)); agua = mix(agua, vec3(0.300, 0.560, 0.720), longe * 0.7);
	float faixa = abs(fract(n * 3.0 + v_h * 0.25 + t * 0.05) - 0.5) * 2.0; agua += vec3(0.42, 0.52, 0.56) * smoothstep(0.90, 0.985, faixa) * (0.55 + 0.45 * m);
	agua = mix(agua, mix(vec3(0.38, 0.66, 0.84), vec3(0.66, 0.86, 0.95), smoothstep(0.35, 0.75, n)) + vec3(0.30) * smoothstep(0.88, 0.97, faixa), raso * 0.88);
	// gelo miúdo boiando: células claras de borda dura
	vec2 g = v_wp.xz * vec2(0.55, 0.85) + vai * 5.0 + d * 1.1; vec2 c = floor(g), f = fract(g) - 0.5; float a = fract(sin(dot(c, vec2(12.98, 78.23))) * 43758.5); float r = length(f + (vec2(a, fract(a * 7.3)) - 0.5) * 0.45) + d.x * 0.35;
	float lasca = step(0.62, a) * (1.0 - smoothstep(0.16 + 0.14 * fract(a * 3.7), 0.19 + 0.14 * fract(a * 3.7), r)); agua = mix(agua, vec3(0.80, 0.91, 0.97), lasca * 0.9);
	float ls = (v_wp.x - CAMERA_POSITION_WORLD.x - 2.0) / (4.0 + 10.0 * longe); float sol = exp(-ls * ls) * smoothstep(-5.0, -30.0, v_wp.z); agua += vec3(0.95, 0.62, 0.40) * sol * (0.10 + 0.38 * smoothstep(0.45, 0.95, faixa));
	// preso: o mesmo mar, duro e claro, com rachaduras
	float racha = 1.0 - smoothstep(0.0, 0.035, abs(fract(texture(ink_tex, v_wp.xz * vec2(0.05, 0.07) + d * 0.1).r * 3.0) - 0.5)); vec3 gelo = mix(vec3(0.42, 0.66, 0.84), vec3(0.80, 0.91, 0.97), smoothstep(0.3, 0.75, n)); gelo = mix(gelo, vec3(0.20, 0.45, 0.70), racha * 0.6); agua = mix(agua, gelo, preso);
	if (corre > 0.5) {
		if (v_d < 0.0) discard;
		float cara = 1.0 - smoothstep(0.55, 1.5, v_d), fio = texture(ink_tex, vec2(v_wp.z * 0.13 + d.x * 0.2, v_wp.y * 0.07 + hora * 0.45)).r;      // a parede da frente: funda embaixo, verde-clara no alto, riscada de água que cai
		vec3 parede = mix(vec3(0.030, 0.130, 0.300), vec3(0.160, 0.480, 0.640), smoothstep(0.10, 0.75, v_d)); parede = mix(parede, vec3(0.55, 0.80, 0.92), smoothstep(0.60, 0.68, fio) * 0.75); agua = mix(agua, parede, cara);
		float topo = smoothstep(0.55, 0.9, v_h + d.x * 0.9) * smoothstep(0.35, 0.6, m + 0.25 * v_h); agua = mix(agua, vec3(0.93, 0.98, 1.0), topo * 0.95); agua = mix(agua, vec3(0.90, 0.96, 1.0), 1.0 - smoothstep(0.05, 0.22, v_d + d.y * 0.3)); agua = mix(agua, vec3(0.70, 0.86, 0.94), smoothstep(0.55, 0.8, m) * 0.40 * (1.0 - smoothstep(4.0, 16.0, v_d)));
	}
	float q = foco.w * (1.0 - smoothstep(foco.z * 0.55, foco.z, distance(v_wp.xz, foco.xy) + d.x * 2.0)); agua = mix(agua, mix(vec3(0.72, 0.10, 0.06), vec3(1.0, 0.56, 0.24), smoothstep(0.35, 0.8, n)), q * 0.72);
	agua = mix(agua, mix(vec3(0.010, 0.006, 0.030), vec3(0.060, 0.035, 0.130), smoothstep(0.45, 0.85, n)) + vec3(0.30, 0.22, 0.55) * smoothstep(0.93, 0.99, faixa) * 0.5, tinta);
	agua = mix(agua, nevoa.rgb * 0.96, ar(v_wp) * 0.75 * (1.0 - tinta)); ALBEDO = pow(agua * escuro(), vec3(1.15));
}
