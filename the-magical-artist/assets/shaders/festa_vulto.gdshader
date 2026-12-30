shader_type spatial;
render_mode unshaded, shadows_disabled;
// Janela de papel aceso com gente em silhueta, que dança toda junta. INSTANCE_CUSTOM: x = sorteio, y = quantos, z = largura / altura.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 cor_a = vec3(1.0, 0.36, 0.08);
uniform float forca = 1.0;
uniform float pulso = 0.0;
uniform float sorri = 0.0;                      // as silhuetas param, viram o rosto e sorriem para fora
uniform float danca = 1.0;
uniform float passo = 0.0;                      // compasso da dança (radianos), contado pelo jogo
varying vec2 v_u;
varying vec3 v_k;
varying vec3 v_wp;
void vertex() { v_u = vec2(UV.x, 1.0 - UV.y); v_k = INSTANCE_CUSTOM.xyz; v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
float cap(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0.0, 1.0)) - r; }
void fragment() {
	vec2 u = vec2(v_u.x * v_k.z, v_u.y); float n = max(floor(v_k.y * 8.0 + 0.5), 1.0), d = 9.0, dr = 9.0;
	for (float i = 0.0; i < n; i++) {
		float s = fract(v_k.x * 7.31 + i * 0.371), h = 0.74 + 0.20 * s - (s > 0.82 ? 0.34 : 0.0), t = passo * (1.0 - sorri), m = danca * (1.0 - sorri);
		vec2 o = vec2((i + 0.5 + (s - 0.5) * 0.35) / n * v_k.z + 0.05 * sin(t) * m, 0.03 * abs(sin(t)) * m + 0.02 * pulso), p = (u - o) / h; p.x -= 0.10 * sin(t) * m * p.y;
		float corpo = cap(p, vec2(0.0, 0.16), vec2(0.0, 0.62), mix(0.20, 0.115, clamp(p.y / 0.66, 0.0, 1.0)));
		// dança de roda: as duas mãos sobem para o mesmo lado, com a manga do quimono pendurada
		float br = sin(t + 0.5) * m;
		for (float l = -1.0; l < 2.0; l += 2.0) {
			float alto = 0.5 + 0.5 * br * l; vec2 om = vec2(0.075 * l, 0.645), co = mix(vec2(0.135 * l, 0.47), om + vec2(0.125 * l, mix(-0.09, 0.06, alto)), m), ma = mix(vec2(0.05 * l, 0.40), co + vec2(mix(0.02, 0.05, alto) * l + 0.07 * br, mix(0.02, 0.17, alto)), m);
			corpo = min(corpo, min(cap(p, om, co, 0.046), cap(p, co, ma, 0.020))); vec2 me = mix(co, ma, 0.45), q = p - me; float cai = 0.21; q.x += q.y * 0.18 * l - 0.05 * cos(t) * m * q.y / cai; corpo = min(corpo, min(length(p - ma - vec2(0.0, 0.015)) - 0.030, max(max(abs(q.x + 0.012 * l) - mix(0.030, 0.082, clamp(-q.y / cai, 0.0, 1.0)), q.y - 0.02), -q.y - cai)));
		}
		vec2 c = p - vec2(0.0, 0.87); corpo = min(corpo, min(length(c) - 0.105, length(c - vec2(s > 0.45 ? 0.0 : 0.09, 0.12)) - (s > 0.45 ? 0.050 : 0.036)));
		d = min(d, corpo * h);
		vec2 q = vec2(abs(c.x), c.y); dr = min(dr, min(max(abs(length(q - vec2(0.043, 0.008)) - 0.020) - 0.006, 0.010 - c.y), max(abs(length(c) - 0.062) - 0.007, c.y + 0.012)));
	}
	float f = forca * (1.0 + 0.35 * pulso), l = 1.0 - 0.55 * length((v_u - vec2(0.5, 0.42)) * vec2(0.8, 1.1));
	vec3 papel = mix(cor_a, vec3(1.0, 0.80, 0.46), 0.62) * l * mix(0.10, 1.05, clamp(f, 0.0, 1.3)) * (0.94 + 0.10 * texture(ink_tex, v_wp.xy * 0.6).r), c = mix(papel, papel * 0.10 + vec3(0.012, 0.006, 0.03), smoothstep(0.022, -0.012, d));
	c = mix(c, papel * 1.35, smoothstep(0.004, -0.002, dr) * sorri);
	float bd, k = cor_do_mundo(v_wp, bd), ne = ar(v_wp) * 0.8; c = mix(PAPEL * mix(0.98, 0.72, smoothstep(0.02, -0.01, d)), c, k);
	ALBEDO = pow(pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)) * (1.0 - ne) + pow(nevoa.rgb, vec3(1.0 / 2.2)) * ne, vec3(2.2)) * pow(escuro(), 1.6);
}
