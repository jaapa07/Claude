shader_type spatial;
render_mode specular_disabled, ambient_light_disabled, cull_disabled;
// Gente de papel: a folha creme, o desenho por cima em nanquim lilás, vincos de dobra e a beirada que se desfia.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap;
uniform float some = 0.0;                      // 1 = desfeito
uniform vec3 folha : source_color = vec3(0.93, 0.88, 0.76);
uniform vec3 nanquim : source_color = vec3(0.20, 0.13, 0.42);
uniform float brilho = 0.0;
uniform float flash = 0.0;
uniform float agua = 0.0;                      // encharcado de Azul: a folha escurece de baixo para cima e pesa
varying vec3 v_wp;
varying vec3 v_op;
void vertex() { v_op = VERTEX; v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float n = texture(ink_tex, v_op.xy * 1.3 + v_op.z).r; if (n < some * 1.05 - 0.02) discard;
	vec3 t = texture(tex, UV).rgb; float l = dot(t, vec3(0.30, 0.59, 0.11)); float d = smoothstep(0.62, 0.10, l);
	vec3 c = mix(folha, nanquim, d * 0.72); c = mix(c, folha * vec3(0.86, 0.82, 0.92), smoothstep(0.04, 0.0, abs(fract(v_op.y * 2.6 + v_op.x * 0.8) - 0.5)) * 0.5);
	c += vec3(0.55, 0.30, 1.0) * (smoothstep(some * 1.05 + 0.06, some * 1.05, n) * step(0.001, some) + brilho * 0.5);
	float mo = agua * smoothstep(-0.15, 0.25, agua * 1.5 - n * 0.55 - v_op.y * 0.18); c = mix(c, c * vec3(0.42, 0.58, 0.98), mo); c += vec3(0.10, 0.28, 0.55) * mo * smoothstep(0.62, 0.80, n);
	float ne = ar(v_wp), e = escuro(); c = noturno_com(c, luz_se_noite(v_wp), 1.0); ALBEDO = c * pow((1.0 - ne) * e, 2.2); EMISSION = vec3(0.4, 0.2, 0.9) * brilho * 0.25 + vec3(flash * 0.8); ROUGHNESS = 1.0;
}
void light() { if (LIGHT_IS_DIRECTIONAL) { float k = dot(NORMAL, LIGHT) * 0.5 + 0.5; DIFFUSE_LIGHT += mix(sombra_cor.rgb, vec3(1.0), smoothstep(0.42, 0.50, k * mix(0.55, 1.0, ATTENUATION))) * LIGHT_COLOR / PI; } else DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI; }
