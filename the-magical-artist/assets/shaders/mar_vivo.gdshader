shader_type spatial;
render_mode unshaded, shadows_disabled, cull_disabled;
// O mar que volta (capítulo 18): as mesmas dunas viram ondas azuis com fio de ouro. `frente` = z até onde a água já chegou, vinda do horizonte.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform float frente = 40.0;
uniform float hora = 0.0;          // o relógio das ondas, o mesmo que balança os barcos (living_sea.gd)
uniform float agita = 1.0;
varying vec3 v_wp;
varying float v_h;
varying float v_k;
float crista(float p) { float s = 0.5 + 0.5 * sin(p + 0.55 * sin(p)); return s * s; }
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_k = smoothstep(-3.0, 3.0, frente - w.z + 1.6 * sin(w.x * 0.21) + sin(w.x * 0.53)); float t = hora * v_k;
	float amp = mix(0.10, 1.25, smoothstep(-5.0, -34.0, w.z)) * mix(1.25, agita, v_k);
	v_h = 0.62 * crista(w.x * 0.34 + w.z * 0.26 + t * 0.85) + 0.38 * crista(-w.x * 0.21 + w.z * 0.47 + t * 0.62);
	w.y += amp * (v_h - 0.3) + 0.5 * exp(-pow((frente - w.z - 1.5) / 2.4, 2.0)); v_wp = w; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	float t = hora; vec2 p = v_wp.xz * vec2(0.060, 0.105); float longe = smoothstep(-6.0, -46.0, v_wp.z);
	vec2 d = vec2(texture(ink_tex, p * 0.9 + t * 0.006).r, texture(ink_tex, p * 1.2 + 0.4 - t * 0.008).r) - 0.5; float n = texture(ink_tex, p * 0.8 + d * 0.30 + vec2(t * 0.004, t * 0.010)).r;
	float faixa = abs(fract(n * 4.0 + v_h * 1.6 + t * 0.03) - 0.5) * 2.0, veio = smoothstep(0.90, 0.985, faixa), veu = smoothstep(0.30, 0.95, faixa), alto = smoothstep(0.45, 0.85, v_h + d.x * 0.25);
	vec3 agua = mix(vec3(0.022, 0.085, 0.330), vec3(0.045, 0.270, 0.660), 0.30 * veu + 0.70 * alto); agua = mix(agua, mix(vec3(0.055, 0.120, 0.420), vec3(0.150, 0.330, 0.700), alto), longe * 0.85);
	agua += vec3(1.0, 0.62, 0.16) * veio * mix(0.70, 0.95, alto); agua += vec3(1.0, 0.72, 0.34) * smoothstep(0.80, 0.93, v_h + d.x * 0.18) * (0.35 + 0.35 * longe);
	float sol = exp(-pow((v_wp.x - CAMERA_POSITION_WORLD.x + 1.5) / (5.0 + 12.0 * longe), 2.0)) * smoothstep(-8.0, -40.0, v_wp.z); agua += vec3(1.0, 0.52, 0.18) * sol * (0.12 + 0.42 * veu);
	vec3 areia = mix(vec3(0.66, 0.40, 0.40), vec3(0.98, 0.73, 0.52), smoothstep(0.15, 0.75, v_h + d.x * 0.10)) * (0.94 + 0.10 * veu);
	float k = smoothstep(0.35, 0.65, v_k + d.y * 0.35), espuma = 1.0 - smoothstep(0.02, 0.30, abs(v_k - 0.62 + d.x * 0.5)); vec3 c = mix(areia, agua, k) + vec3(1.0, 0.92, 0.76) * espuma * 0.8 * step(0.01, v_k) * step(v_k, 0.99);
	c = mix(c, nevoa.rgb * 0.92, ar(v_wp) * 0.45 * (1.0 - k)); ALBEDO = mix(pow(c, vec3(1.2)), noturno(nevoa.rgb * 0.4, v_wp, 0.5), noite * 0.75);
}
