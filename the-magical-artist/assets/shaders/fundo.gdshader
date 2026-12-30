shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled, fog_disabled;
// O fundo pintado: um plano muito longe, que acompanha a câmera e desliza devagar.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D a : source_color, filter_linear, repeat_enable;
uniform sampler2D b : source_color, filter_linear, repeat_enable;
uniform float passa = 0.0;          // 0 = pintura a, 1 = pintura b
uniform vec2 desliza = vec2(0.0);   // x da câmera, y do chão
uniform float alto = 46.0;
uniform float base = -13.0;
uniform vec3 olho;
varying vec3 v_wp;

void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
vec2 dobra(vec2 u) { return vec2(abs(mod(u.x + 1.0, 2.0) - 1.0), clamp(u.y, 0.004, 0.996)); }
// Acima da borda da pintura o céu continua: espelha as nuvens e vai virando a cor média do alto.
vec3 ceu(sampler2D s, vec2 u) {
	if (u.y > 0.06) return texture(s, dobra(u)).rgb;
	vec3 m = vec3(0.0); for (int i = 0; i < 6; i++) m += texture(s, vec2(0.08 + 0.17 * float(i), 0.03 + 0.02 * float(i % 2))).rgb;
	return mix(texture(s, dobra(vec2(u.x + min(u.y, 0.0) * 0.25, abs(u.y) * 0.8))).rgb, m / 6.0, smoothstep(0.06, -0.34, u.y) * 0.92);
}

void fragment() {
	vec3 d = v_wp - CAMERA_POSITION_WORLD;
	vec3 fr = -INV_VIEW_MATRIX[2].xyz; vec2 f = normalize(fr.xz);
	float prof = dot(d.xz, f), giro = atan(f.x, -f.y);
	vec2 p = vec2(dot(d.xz, vec2(-f.y, f.x)) / prof * 84.0, d.y / prof * 84.0 + CAMERA_POSITION_WORLD.y - desliza.y);
	vec2 u = vec2((p.x + giro * 70.0 + desliza.x * 0.16) / (alto * 2.4) + 0.5, 1.0 - (p.y - base) / alto);
	vec3 c = mix(ceu(a, u), ceu(b, u), smoothstep(0.0, 1.0, clamp(passa * 1.6 - 0.3 + (texture(ink_tex, u * 0.7).r - 0.5) * 0.6, 0.0, 1.0)));
	float xm = CAMERA_POSITION_WORLD.x + d.x / max(-d.z, 0.01) * 26.0;      // onde este ponto do céu cai no mapa
	float bd, cor = cor_do_mundo(vec3(mix(xm, CAMERA_POSITION_WORLD.x, clamp(abs(giro) * 2.0, 0.0, 1.0)), p.y * 0.22, -12.0), bd);
	if (cor < 0.999) {
		float l = lum(c), h = texture(ink_tex, u * vec2(6.0, 2.6)).g;
		vec3 pp = mix(vec3(0.60, 0.55, 0.56), PAPEL * 1.02, smoothstep(0.04, 0.42, l)) * (0.95 + 0.07 * texture(ink_tex, u * 9.0).b);
		c = mix(mix(pp, vec3(0.42, 0.38, 0.44), smoothstep(0.62, 0.8, h) * smoothstep(0.22, 0.05, l) * 0.7), c, cor);
	}
	c += vec3(0.10, 0.34, 1.0) * bd * 0.35;
	ALBEDO = c * pow(1.0 - penumbra * 0.50, 2.2);
}
