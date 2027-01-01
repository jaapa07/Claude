shader_type spatial;
render_mode specular_disabled, ambient_light_disabled, cull_disabled;
// Um amigo desenhado (capítulo 24): folha clara, traço azul onde o desenho muda de cor, aguada e hachura no que era escuro. Some em manchas, como tinta na água.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap;
uniform float some = 0.0;                      // 1 = desfeito
uniform vec3 folha : source_color = vec3(1.0, 0.97, 0.88);
uniform vec3 nanquim : source_color = vec3(0.07, 0.20, 0.72);
varying vec3 v_wp;
varying vec3 v_op;
float claro_de(vec2 p) { return dot(textureLod(tex, p, 2.0).rgb, vec3(0.30, 0.59, 0.11)); }
void vertex() { v_op = VERTEX; v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float n = texture(ink_tex, v_op.xy * 1.3 + v_op.z).r; if (n < some * 1.05 - 0.02) discard;
	float l = claro_de(UV); float e = 0.0030; float b = abs(claro_de(UV + vec2(e, 0.0)) - claro_de(UV - vec2(e, 0.0))) + abs(claro_de(UV + vec2(0.0, e)) - claro_de(UV - vec2(0.0, e)));
	float esc = smoothstep(0.34, 0.05, l); float hach = smoothstep(0.34, 0.46, abs(fract((v_op.y + v_op.x * 0.7) * 19.0) - 0.5));
	float d = clamp(esc * (0.42 + 0.28 * hach) + smoothstep(0.08, 0.22, b) * 0.90, 0.0, 1.0);
	vec3 c = mix(folha, nanquim, d); c = mix(c, vec3(0.25, 0.62, 1.0), (1.0 - smoothstep(some * 1.05, some * 1.05 + 0.07, n)) * step(0.001, some));
	float ne = ar(v_wp), es = escuro(); c = noturno_com(c, luz_se_noite(v_wp), 1.0); ALBEDO = c * pow((1.0 - ne) * es, 2.2); EMISSION = c * 0.16; ROUGHNESS = 1.0;
}
void light() { if (LIGHT_IS_DIRECTIONAL) { float k = dot(NORMAL, LIGHT) * 0.5 + 0.5; DIFFUSE_LIGHT += mix(sombra_cor.rgb, vec3(1.0), smoothstep(0.36, 0.50, k)) * LIGHT_COLOR / PI; } else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI; }
