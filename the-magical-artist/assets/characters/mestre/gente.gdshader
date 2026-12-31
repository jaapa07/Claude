shader_type spatial;
render_mode unshaded, cull_disabled;
// A cabeça do Torvald: pele, cabelo e a máscara dele, de madeira emendada a ouro. A pintura vem da textura (tools/arte/mestre_rosto.py); os olhos são desenhados aqui, para aguentarem um close, piscarem, olharem e marejarem.
// `alivio` leva o rosto do cansaço ao alívio: as sobrancelhas soltam, os cantos da boca sobem, e o ouro da emenda acende de leve.
// Debaixo da máscara não há rosto nenhum: os furos mostram os olhos num plano mais fundo, que anda com o ponto de vista.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
uniform float abre : hint_range(0.0, 1.2) = 1.0;            // pálpebras: 0 = fechadas
uniform vec2 olhar = vec2(0.0);                              // para onde a íris vai (-1..1; +x = lado esquerdo dele, +y = para baixo)
uniform float alivio : hint_range(0.0, 1.0) = 0.0;
uniform float mareja : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);
uniform vec3 cab_x = vec3(1.0, 0.0, 0.0);                    // para onde a cabeça está virada (o corpo manda a cada quadro)
uniform vec3 cab_y = vec3(0.0, 1.0, 0.0);
uniform vec3 cab_z = vec3(0.0, 0.0, 1.0);
varying vec3 v_wp;
varying vec3 v_n;
varying vec4 v_c;

void vertex() { vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_wp = w; v_c = COLOR; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); }

float faixa(float d, float g, float aa) { return smoothstep(g + aa, g - aa, abs(d)); }
// O furo do olho na madeira: positivo do lado de dentro, em unidades do desenho.
float furo(vec2 q) { float u = clamp(q.x / 11.4, -1.0, 1.0), k = 1.0 - u * u; return min(q.y + 5.3 * pow(k, 0.62) - 0.5 * u, 4.5 * pow(k, 0.75) + 0.9 * u - q.y) - 2.0 * max(abs(q.x) - 11.4, 0.0); }
void fragment() {
	vec2 uv = UV, p = vec2((UV.x * 1024.0 - 4.0) / 672.0 * 104.0 - 52.0, (UV.y * 1024.0 - 4.0) / 832.0 * 128.0 + 78.0); bool rosto = UV.x < 0.66 && v_c.b < 0.5; float lado = p.x < 0.0 ? -1.0 : 1.0, ax = abs(p.x), oco = 0.0, ouro = 0.0; bool madeira = UV.x > 0.668 && UV.y > 0.4925;
	if (rosto && alivio > 0.0) {                                                         // a pintura se mexe por baixo da forma
		float canto = exp(-pow((ax - 12.5) / 5.5, 2.0) - pow((p.y - 177.0) / 5.0, 2.0)), bochecha = exp(-pow((ax - 21.0) / 8.0, 2.0) - pow((p.y - 164.0) / 9.0, 2.0)), dentro = exp(-pow((ax - 8.0) / 6.0, 2.0) - pow((p.y - 123.0) / 7.0, 2.0)), fora = exp(-pow((ax - 24.0) / 8.0, 2.0) - pow((p.y - 127.0) / 7.0, 2.0));
		vec2 d = alivio * vec2(-lado * 1.8 * canto, 3.4 * canto + 1.5 * bochecha + 2.3 * dentro - 1.2 * fora); uv += d * vec2(672.0 / 104.0, 832.0 / 128.0) / 1024.0;
	}
	if (madeira) { lado = UV.y > 1.25 ? -1.0 : 1.0; if (lado < 0.0) uv.y -= 1.0; ax = (uv.x * 1024.0 - 690.0) / 328.0 * 46.0; p = vec2(ax * lado, (uv.y * 1024.0 - 508.0) / 512.0 * 114.0 + 96.0); }
	vec4 t = texture(tex, uv);
	vec3 c = t.rgb, vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp), n = normalize(v_n) * (FRONT_FACING ? 1.0 : -1.0); float fr = 1.0 - max(dot(n, vis), 0.0), olho = 0.0;
	if (madeira) {
		float d = (texture(tex, vec2(4.0 + (p.y - 96.0) / 114.0 * 640.0, 842.0 + (p.x + 46.0) / 92.0 * 176.0) / 1024.0).a - 0.5) * 8.0, ad = max(fwidth(d), 0.05), f = furo(vec2(ax - 17.4, p.y - 140.6)), af = max(fwidth(ax) + fwidth(p.y), 0.05) * 0.5; d += 0.30 + clamp(ad * 0.55, 0.0, 1.5);              // o ouro engrossa um pouco, e mais de longe, para não sumir
		c = mix(c, vec3(1.0, 0.62, 0.18), alivio * 0.60 * smoothstep(-3.0, 0.0, d)); c = mix(c, vec3(0.36, 0.17, 0.07), smoothstep(-0.55 - ad, -0.55 + ad, d) * 0.85); ouro = smoothstep(-ad, ad, d);
		c = mix(c, mix(mix(vec3(0.74, 0.38, 0.05), vec3(1.0, 0.71, 0.24), smoothstep(0.30, 0.85, d + 0.35 * n.y)), vec3(1.0, 0.76, 0.22), alivio * (0.62 + 0.14 * sin(TIME * 1.7 + p.y * 0.12))), ouro);
		c = mix(c, vec3(0.27, 0.15, 0.13), smoothstep(-0.75 - af, -0.75 + af, f)); ouro *= smoothstep(af, -af, f + 0.75);
		c *= mix(vec3(1.03, 0.98, 0.89), vec3(1.0), ouro);
		if (!FRONT_FACING) { c = vec3(0.30, 0.20, 0.17); ouro = 0.0; }
		else if (f > -af) {
			vec2 desvio = vec2(-dot(vis, cab_x), dot(vis, cab_y)) / max(dot(vis, cab_z), 0.30) * 3.4; vec2 fun = p + desvio; float fd = furo(vec2(fun.x * lado - 17.4, fun.y - 140.6)); vec3 parede = mix(vec3(0.34, 0.20, 0.16), vec3(0.70, 0.50, 0.33), smoothstep(0.5, 3.5, fun.y - 140.6));
			p = fun; ax = fun.x * lado; oco = smoothstep(-af, af, f); c = mix(c, mix(parede, vec3(0.80, 0.56, 0.46), smoothstep(-af, af, fd)), oco);
		}
	}
	if (rosto || oco > 0.0) {
		vec3 fora = c;
		vec2 q = vec2((ax - 17.4) / 8.6, p.y - 140.6); float aa = max(fwidth(q.x) * 8.6, 0.02) * 0.9, u = clamp(q.x, -1.0, 1.0), u2 = 1.0 - u * u, ab = abre * (1.0 - 0.16 * alivio);
		float baixo = 0.35 + 2.35 * pow(u2, 0.75) - 0.55 * u - 0.45 * alivio * u2, cima0 = -(4.1 * pow(u2, 0.62)) - 0.15 * u + 0.35 - 0.9 * smoothstep(0.2, 1.0, u) * u2, cima = mix(baixo - 0.10, cima0 + 0.55, ab), dentro = step(abs(q.x), 1.0);
		olho = dentro * smoothstep(-aa, aa, q.y - cima) * smoothstep(aa, -aa, q.y - baixo);
		if (abs(q.x) < 1.5 && abs(q.y) < 9.0) {
			float dobra = cima0 - 1.75 - 0.35 * u; c = mix(c, c * vec3(0.80, 0.66, 0.66), dentro * smoothstep(dobra, cima, q.y) * step(q.y, cima + 0.2) * 0.55 * ab);              // a pálpebra, pesada
			c = mix(c, vec3(0.40, 0.21, 0.21), dentro * faixa(q.y - dobra, 0.16 * (0.4 + u2), aa) * 0.75 * smoothstep(0.1, 0.6, ab)); 
			vec2 xy = vec2(p.x - lado * 17.4, p.y - 140.6), io = vec2(olhar.x * 3.0, -0.55 + olhar.y * 1.4), r = xy - io; float d = length(r * vec2(1.0, 0.97)), ri = 3.75;
			vec3 b = mix(vec3(0.97, 0.94, 0.91), vec3(0.72, 0.64, 0.70), smoothstep(1.9, 0.2, q.y - cima)); b = mix(b, vec3(0.90, 0.62, 0.58), smoothstep(0.62, 1.0, abs(u)) * 0.60); b = mix(b, vec3(0.88, 0.60, 0.58), smoothstep(1.0, 0.0, baixo - q.y) * 0.45);
			float ang = atan(r.y, r.x), raios = 0.5 + 0.5 * sin(ang * 23.0 + 2.0 * sin(ang * 7.0)); vec3 ir = mix(vec3(0.18, 0.085, 0.055), vec3(0.62, 0.34, 0.15), smoothstep(-2.4, 2.8, r.y)); ir = mix(ir, vec3(0.90, 0.60, 0.28), smoothstep(0.5, 3.2, r.y) * smoothstep(ri, 2.0, d) * 0.60); ir *= 0.86 + 0.24 * raios * smoothstep(1.3, 2.6, d);
			ir = mix(ir, vec3(0.085, 0.040, 0.040), smoothstep(ri - 0.95, ri - 0.25, d)); ir = mix(ir, vec3(0.030, 0.016, 0.026), smoothstep(1.62 + aa, 1.62 - aa, d)); b = mix(b, ir, smoothstep(ri + aa, ri - aa, d));
			b *= mix(vec3(0.52, 0.44, 0.52), vec3(1.0), smoothstep(0.0, 1.5, q.y - cima));                                                                              // a sombra da pálpebra em cima do olho
			b = mix(b, vec3(1.0, 0.98, 0.94), smoothstep(1.0 + aa, 1.0 - aa, length((r - vec2(-1.25, -1.05)) * vec2(1.0, 0.86)))); b = mix(b, vec3(1.0, 0.93, 0.84), 0.85 * smoothstep(0.48 + aa, 0.48 - aa, length(r - vec2(1.45, 1.35))));
			float agua = faixa(q.y - baixo + 0.42 + 0.22 * mareja, 0.10 + 0.30 * mareja, aa); b = mix(b, vec3(1.0, 0.97, 0.95), agua * u2 * (0.45 + 0.50 * mareja) * (0.75 + 0.25 * sin(TIME * 2.2 + u * 5.0)));
			c = mix(c, b, olho);
			float cil = q.y - cima + 0.10, g = mix(0.22, 0.62, smoothstep(-1.0, 0.75, u)) * (0.72 + 0.28 * u2); c = mix(c, vec3(0.105, 0.058, 0.075), dentro * faixa(cil, g, aa));      // cílios de cima
			float rabo = smoothstep(1.26, 0.92, q.x) * step(0.90, q.x); c = mix(c, vec3(0.105, 0.058, 0.075), rabo * faixa(q.y - 0.30 - (q.x - 0.95) * 4.6, 0.42 * (1.26 - q.x) / 0.34, aa));
			c = mix(c, vec3(0.44, 0.20, 0.20), dentro * faixa(q.y - baixo - 0.10, 0.13 + 0.10 * smoothstep(0.0, 0.9, u), aa) * 0.80);
			c = mix(c, vec3(0.93, 0.62, 0.56), smoothstep(1.0, 0.7, length((vec2(q.x + 0.965, q.y - 0.42)) * vec2(9.0, 1.15))) * ab);                               // o cantinho de dentro
		}
		if (madeira) { float fd = furo(vec2(ax - 17.4, p.y - 140.6)); c = mix(fora, c * mix(vec3(0.50, 0.42, 0.50), vec3(1.0), smoothstep(0.2, 2.6, fd + 0.6 * (p.y - 140.6))), oco * smoothstep(-0.05, 0.05, fd)); olho = oco; }      // a madeira faz sombra no que está dentro
	}
	float l = dot(n, normalize(luz)) * 0.5 + 0.5 - (1.0 - v_c.r) * 0.30, som = smoothstep(0.455, 0.545, l); vec3 pele_s = v_c.b > 0.5 ? vec3(0.46, 0.44, 0.66) : (madeira ? vec3(0.66, 0.55, 0.62) : vec3(0.72, 0.56, 0.62));
	c *= mix(mix(pele_s, vec3(0.88), max(olho * 0.75, ouro * (0.45 + 0.55 * alivio))), vec3(1.0), som); if (v_c.b < 0.5) c = mix(c, c * vec3(1.05, 0.78, 0.70), (1.0 - abs(som * 2.0 - 1.0)) * 0.35 * (1.0 - olho));         // a pele esquenta na virada da sombra
	c = mix(c, c * 1.12 + vec3(0.03, 0.02, 0.0), smoothstep(0.72, 0.80, l) * (1.0 - olho) * (madeira ? 0.0 : 0.55)); c += vec3(1.0, 0.62, 0.30) * smoothstep(0.70, 0.90, fr) * smoothstep(-0.1, 0.5, n.x) * 0.22;      // recorte morno das lanternas
	if (some > 0.0 && texture(ink_tex, v_wp.xy * 0.42).r - some * 1.1 + 0.05 < 0.0) discard;
	ALBEDO = mix(c * 0.96, vec3(1.0), flash);
}
