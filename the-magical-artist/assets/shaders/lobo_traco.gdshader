shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// O rascunho da pata do Lobo (riscos que tremem como desenho refeito a cada instante) e os olhos dele.
// UV.x corre ao longo do risco; UV.y vai do ombro (0) ao chão (1).
#include "res://assets/shaders/ink.gdshaderinc"
uniform vec4 veio : source_color = vec4(0.42, 0.88, 1.0, 1.0);
uniform vec4 borda : source_color = vec4(0.13, 0.33, 1.0, 1.0);
uniform float perna = 0.0;                   // o que já virou tinta deixa de ser rascunho
uniform float olho = 0.0;                    // 1 = esta peça é um olho
uniform float energia = 1.0;
uniform float fecha : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float flash = 0.0;
uniform vec4 portal = vec4(0.0);
varying vec3 v_wp;
void vertex() {
	float q = floor(TIME * 6.0);
	if (olho < 0.5) VERTEX += 0.0055 * vec3(sin(UV.x * 9.0 + q * 2.4), sin(UV.x * 7.0 + q * 4.1), sin(UV.x * 11.0 + q * 1.7));
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	if (dot(portal.xyz, portal.xyz) > 0.5 && dot(v_wp, portal.xyz) < portal.w) discard;
	if (some > 0.001 && texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4 < some * 1.08 - 0.04) discard;
	vec3 c;
	if (olho > 0.5) { if (fecha > 0.98) discard; c = mix(veio.rgb, vec3(1.0), 0.40) * (0.70 + 0.35 * energia); }
	else {
		if (perna > 0.001 && UV.y < perna * 1.12 - 0.06) discard;
		float g = texture(ink_tex, vec2(UV.x * 0.8, UV.y * 0.6 + floor(TIME * 6.0) * 0.13)).r;
		if (g < 0.27) discard;                   // risco de grafite: falha aqui e ali
		c = mix(borda.rgb, veio.rgb, 0.45 + 0.55 * g);
		c = mix(vec3(1.0), c, smoothstep(0.0, 0.10, abs(UV.y - perna * 1.12 + 0.06)));
	}
	ALBEDO = mix(c, vec3(1.0), flash);
}
