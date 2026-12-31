shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled;
// O mar que voltou, aceso pelo Ouro Primeiro. `sombra` escurece a faixa em que o vulto está refletido.
uniform sampler2D tinta : filter_linear_mipmap, repeat_enable;
uniform float sombra = 0.0;
uniform float centro = 0.0;
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; w.y += (sin(w.x * 0.35 + TIME * 0.9) + sin(w.z * 0.5 - TIME * 0.7 + w.x * 0.15)) * 0.10; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0); }
void fragment() {
	float longe = smoothstep(8.0, 90.0, -w.z); vec2 p = w.xz * vec2(0.030, 0.075); vec2 d = vec2(texture(tinta, p + TIME * 0.008).r, texture(tinta, p * 1.3 - TIME * 0.010).r) - 0.5;
	float n = texture(tinta, p * 0.8 + d * 0.30 + vec2(TIME * 0.004, TIME * 0.012)).r; float f = abs(fract(n * 6.0 + TIME * 0.05) - 0.5) * 2.0; float veio = smoothstep(0.80, 0.98, f), veu = smoothstep(0.2, 0.95, f);
	vec3 c = mix(vec3(0.045, 0.035, 0.14), vec3(0.42, 0.20, 0.07), veu * 0.75) + vec3(1.0, 0.66, 0.20) * veio * (0.95 - longe * 0.35);
	float brilho = exp(-pow((w.x - centro) / (9.0 + longe * 22.0), 2.0)); c += vec3(1.0, 0.62, 0.22) * brilho * (0.10 + 0.42 * veu) * (1.0 - sombra); c = mix(c, vec3(0.92, 0.50, 0.20), smoothstep(0.80, 1.0, longe) * 0.7 * (1.0 - 0.6 * sombra));
	float s = sombra * exp(-pow((w.x - centro + d.x * 10.0) / (11.0 + longe * 12.0), 4.0)) * smoothstep(2.0, 30.0, -w.z); ALBEDO = mix(c, vec3(0.030, 0.018, 0.085) + vec3(0.30, 0.16, 0.62) * veio * 0.55, s * 0.90);
}
