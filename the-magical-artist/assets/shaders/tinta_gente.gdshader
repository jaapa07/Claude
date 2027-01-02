shader_type spatial;
render_mode unshaded, cull_back;
// Gente feita de tinta: o mesmo modelo e a mesma folha de cor, lidos como desenho. O claro e o escuro da pintura viram azul-noite, o risco miúdo (floco, barra, fio de cabelo) acende e a beirada é elétrica.
// Nasce do traço: `nasce` sobe dos pés à cabeça, com a frente em brasa.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_black;
uniform vec4 fundo : source_color = vec4(0.008, 0.010, 0.045, 1.0);
uniform vec4 plano : source_color = vec4(0.022, 0.040, 0.200, 1.0);
uniform vec4 borda : source_color = vec4(0.13, 0.36, 1.0, 1.0);
uniform vec4 veio : source_color = vec4(0.45, 0.90, 1.0, 1.0);
uniform float energia = 1.0;
uniform float chato : hint_range(0.0, 1.0) = 0.0;
uniform vec3 pivo = vec3(0.0);
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform float nasce : hint_range(0.0, 1.0) = 1.0;
uniform float alto = 2.0;
uniform vec4 rosto = vec4(0.0, 0.875, 0.148, 1.0);            // a faixa da folha onde está o rosto (u0, v0, u1, v1): ali os olhos acendem
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);

varying vec3 v_wp;
varying vec3 v_n;
varying float v_ao;
varying float v_alt;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, f = INV_VIEW_MATRIX[2].xyz;
	w -= f * dot(w - pivo, f) * chato * 0.985;
	v_wp = w; v_ao = COLOR.r; v_alt = (w.y - MODEL_MATRIX[3].y) / alto; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	float mancha = texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4, corte = 1.0;
	if (some > 0.001) corte = mancha - some * 1.08 + 0.04;
	if (nasce < 0.999) corte = min(corte, (nasce * 1.35 - 0.10 - v_alt) + (mancha - 0.5) * 0.55);
	if (corte < 0.0) discard;
	vec3 t = texture(tex, UV).rgb, nn = normalize(v_n), vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp);
	float lt = lum(t), perto = lum(textureLod(tex, UV, 4.5).rgb), fr = 1.0 - max(dot(nn, vis), 0.0);
	float l = dot(nn, normalize(luz)) * 0.5 + 0.5 - (1.0 - v_ao) * 0.35, seco = texture(ink_tex, v_wp.xy * 0.7 + v_wp.z).r;
	float vermelho = smoothstep(0.16, 0.40, t.r - max(t.g, t.b));                                       // olhos e faixa
	vec3 c = mix(fundo.rgb, plano.rgb, 0.10 + 0.50 * smoothstep(0.25, 0.85, lt));                       // o que era branco fica um tom acima do que era azul: a roupa continua a se ler
	c = mix(c, c * 0.45, smoothstep(0.54, 0.46, l)); c += plano.rgb * 1.1 * smoothstep(0.73, 0.77, l + (seco - 0.5) * 0.10);
	c += borda.rgb * 0.55 * vermelho * smoothstep(0.30, 0.60, l);
	float olho = smoothstep(0.30, 0.50, t.r - max(t.g, t.b)) * step(rosto.x, UV.x) * step(UV.x, rosto.z) * step(rosto.y, UV.y) * step(UV.y, rosto.w);
	float risco = smoothstep(0.10, 0.30, lt - perto) * (1.0 - vermelho);
	c += veio.rgb * risco * 0.80 * energia * (0.72 + 0.55 * texture(ink_tex, v_wp.xy * 0.22 + vec2(TIME * 0.05, -TIME * 0.09)).r);
	c = mix(c, c * 0.35, smoothstep(0.10, 0.28, perto - lt) * (1.0 - vermelho));
	float r = smoothstep(0.58, 0.74, fr + (seco - 0.5) * 0.20);
	c = mix(c, borda.rgb, r * 0.90); c += veio.rgb * 0.55 * smoothstep(0.80, 0.96, fr + (seco - 0.5) * 0.15) * energia;
	c = mix(c, veio.rgb * 1.3, (1.0 - smoothstep(0.0, 0.10, corte)) * step(0.001, some + 1.0 - nasce));
	c = mix(c, veio.rgb * 1.25 * energia, olho);
	ALBEDO = mix(c, vec3(1.0), flash);
}
