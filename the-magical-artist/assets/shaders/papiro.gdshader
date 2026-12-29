shader_type spatial;
render_mode unshaded, cull_disabled;
// Papiro das pinturas: desenrola, recebe o desenho na ordem das pinceladas e fica marcado quando o desenho sai dele.
#include "res://assets/shaders/ink.gdshaderinc"
global uniform float penumbra;

uniform sampler2D desenho : source_color, filter_linear_mipmap, hint_default_transparent;
uniform sampler2D ordem : filter_linear, hint_default_white;
uniform sampler2D selo : source_color, filter_linear_mipmap, hint_default_transparent;
uniform vec2 tam = vec2(2.0, 3.0);          // metros, já todo aberto
uniform vec4 area = vec4(0.1, 0.1, 0.9, 0.9); // onde o desenho fica
uniform float aberto : hint_range(0.0, 1.0) = 1.0;
uniform float progresso = -0.1;              // 0..1: quanto do desenho já foi pintado
uniform float vazia : hint_range(0.0, 1.0) = 0.0;
uniform float acende : hint_range(0.0, 1.0) = 0.0;
uniform float esboco = 0.0;                  // o papel mostra, de leve, o que espera
varying vec2 v_uv; varying float v_l;

void vertex() {
	v_uv = vec2(UV.x, UV.y * aberto); float y = v_uv.y; VERTEX.y = -y * tam.y; float solta = sin(3.14159 * UV.y);
	float w = sin(TIME * 1.35 + y * 4.2 + UV.x * 1.7) * 0.6 + sin(TIME * 2.3 - y * 7.0 + UV.x * 3.0) * 0.4; VERTEX.z += w * 0.055 * solta * min(tam.y, 3.0); v_l = w * solta;
}

void fragment() {
	vec2 m = v_uv * tam;                                                         // em metros
	vec4 n = texture(ink_tex, m * 0.23); vec4 g = texture(ink_tex, m * 0.9 + 0.3); float beira = min(min(m.x, tam.x - m.x), 10.0); float rasga = (g.r - 0.5) * 0.09 + (texture(ink_tex, m * 2.3).a - 0.5) * 0.04;
	if (beira + rasga < 0.030) discard;
	vec3 c = mix(vec3(0.985, 0.935, 0.80), vec3(0.90, 0.80, 0.60), smoothstep(0.35, 0.85, n.r) * 0.55 + 0.10 * g.b); c *= 0.965 + 0.05 * smoothstep(0.4, 0.6, texture(ink_tex, m * vec2(0.35, 3.1)).a); c = mix(c, vec3(0.70, 0.52, 0.32), smoothstep(0.16, 0.02, beira + rasga) * 0.55);
	float fx = min(abs(m.x - 0.16), abs(tam.x - 0.16 - m.x)); float fy = min(abs(m.y - 0.16), abs(tam.y - 0.16 - m.y)); bool den = m.x > 0.14 && m.x < tam.x - 0.14 && m.y > 0.14 && m.y < tam.y - 0.14; float fio = den ? smoothstep(0.022, 0.012, min(fx, fy) + (g.a - 0.5) * 0.010) : 0.0; c = mix(c, vec3(0.62, 0.17, 0.13), fio * 0.75);     // moldura vermelha
	if (FRONT_FACING) {
		vec2 u = (v_uv - area.xy) / (area.zw - area.xy);
		if (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) {
			vec4 t = texture(desenho, u); float o = texture(ordem, u).r; float feito = smoothstep(o - 0.012, o + 0.012, progresso); float fresco = feito * (1.0 - smoothstep(0.0, 0.16, progresso - o)); float h1 = textureLod(desenho, u, 2.0).a; float h2 = textureLod(desenho, u, 3.6).a;
			float risco = smoothstep(0.10, 0.45, h1) * smoothstep(0.95, 0.55, h1); c = mix(c, vec3(0.50, 0.44, 0.42), risco * esboco * (1.0 - feito) * (0.55 + 0.45 * step(0.45, texture(ink_tex, m * 1.7).g)));
			float sai = smoothstep(vazia * 1.25 - 0.12, vazia * 1.25 + 0.05, texture(ink_tex, m * 0.55).r * 0.6 + (1.0 - u.y) * 0.4); float a = t.a * feito * (vazia > 0.001 ? sai : 1.0);
			c = mix(c, c * vec3(0.80, 0.84, 0.98), h2 * feito * 0.55); c = mix(c, vec3(0.66, 0.60, 0.62), t.a * feito * (1.0 - a) * 0.35);
			vec3 d = t.rgb * vec3(0.92, 0.96, 1.05); d = mix(d, vec3(0.30, 0.68, 1.0), fresco * 0.75); d = mix(d, mix(vec3(0.20, 0.58, 1.0), vec3(1.0), lum(t.rgb)), acende * 0.9); c = mix(c, d, a); c += vec3(0.25, 0.55, 1.0) * (1.0 - a) * h2 * (acende * 0.8 + fresco * 0.35);
		}
		vec2 s = (m - (tam - vec2(0.50, 0.50))) / 0.30; if (s.x > 0.0 && s.y > 0.0 && s.x < 1.0 && s.y < 1.0) { vec4 q = texture(selo, s); c = mix(c, vec3(0.76, 0.13, 0.10), clamp(q.a * 1.1, 0.0, 1.0) * 0.85); }
	} else c *= vec3(0.90, 0.86, 0.80);
	c *= 0.93 + 0.11 * v_l; c *= mix(0.72, 1.0, smoothstep(0.0, 0.10, v_uv.y)) * mix(0.70, 1.0, smoothstep(0.0, 0.09, aberto - v_uv.y));
	ALBEDO = c * (1.0 - penumbra * 0.35);
}
