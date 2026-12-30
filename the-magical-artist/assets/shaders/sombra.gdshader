shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled;
// Um boneco de papel do teatro de sombras. Os da peça são escuros; o que o Sakray pinta é azul e aparece por onde o pincel passa.
// tex (assets/environments/sombras.png): R = recorte, G = ordem do pincel, B = furos por onde a luz passa.
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D tex : filter_linear_mipmap, hint_default_black;
uniform vec4 reg = vec4(0.0, 0.0, 1.0, 1.0);
uniform float feito = 1.0;
uniform float azul = 0.0;
uniform float apaga = 1.0;               // 1 = inteiro, 0 = sumiu
uniform float buraco = 0.0;              // 1 = só o vazio de quem foi recortado: contorno de tesoura e papel mais claro
uniform float porta = 0.0;               // 1 = o desenho solto de uma porta (a onda, o sol, o vento)
uniform float brilho = 0.0;
varying vec3 v_wp;

void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 u = reg.xy + clamp(UV, 0.002, 0.998) * reg.zw; vec4 t = texture(tex, u); float h = textureLod(tex, u, 3.0).r, g = texture(ink_tex, UV * vec2(1.1, 0.7)).r;
	float p = feito >= 1.0 ? 1.0 : smoothstep(t.g - 0.012, t.g + 0.012, feito), fresco = feito >= 1.0 ? 0.0 : p * (1.0 - smoothstep(0.0, 0.14, feito - t.g));
	float some = smoothstep(apaga - 0.12, apaga + 0.02, g * 0.9 + 0.06) * step(apaga, 0.999);
	vec3 c = mix(vec3(0.075, 0.035, 0.12), vec3(0.16, 0.07, 0.20), g); vec3 az = mix(vec3(0.03, 0.12, 0.56), vec3(0.10, 0.36, 0.98), smoothstep(0.25, 0.75, texture(ink_tex, UV * vec2(0.5, 1.6)).a)); az = mix(az, vec3(0.45, 0.80, 1.0), fresco);
	c = mix(c, az, azul); c = mix(c, mix(vec3(1.0, 0.86, 0.55), vec3(0.84, 0.95, 1.0), azul), t.b * 0.95); c *= 1.0 + brilho;
	float a = t.r * p, luz = h * p * azul * (1.0 - t.r) * (0.35 + 0.6 * brilho); c = mix(c, vec3(0.35, 0.66, 1.0), luz / max(luz + a, 0.001) * step(0.001, luz)); a = max(a, luz);
	if (buraco > 0.5) { float b = smoothstep(0.16, 0.42, h) * smoothstep(0.90, 0.60, h); c = mix(vec3(1.0, 0.95, 0.82), vec3(0.45, 0.30, 0.34), b); a = max(t.r * 0.50, b * 0.85 * step(0.35, fract((UV.x + UV.y) * 26.0))); }
	ALBEDO = c; ALPHA = clamp(a * (1.0 - some), 0.0, 1.0) * mix(1.0, 0.94, porta);
}
