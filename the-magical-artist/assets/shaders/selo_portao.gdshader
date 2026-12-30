shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled;
// O selo pintado num portão: um círculo de pincel com o sinal da porta no meio. "feito" = até onde a pincelada chegou, "vida" = quanto ele ainda segura.
uniform float feito = 0.0;
uniform float vida = 1.0;
uniform float brilho = 0.0;
uniform float miolo = 1.0;
uniform float apaga = 1.0;
uniform vec3 azul : source_color = vec3(0.10, 0.36, 1.0);
uniform vec3 mal : source_color = vec3(0.52, 0.10, 0.78);

float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float barra(vec2 p, vec2 a, vec2 b, float w) { vec2 q = p - a, d = b - a; float t = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return w * (1.0 - 0.45 * t) - length(q - d * t); }

void fragment() {
	vec2 p = (UV - 0.5) * 2.2; p.y = -p.y;
	float g = n(p * 7.0) * 0.6 + n(p * 19.0) * 0.4, r = length(p), a = fract(atan(p.x, p.y) / TAU + 1.0);
	float larg = 0.085 * (1.0 - 0.55 * a) + 0.022 * g;
	float anel = smoothstep(0.0, 0.03, larg - abs(r - 0.86 - 0.03 * a)) * step(a, feito);
	float s = max(max(barra(p, vec2(-0.36, 0.42), vec2(-0.40, -0.46), 0.075), barra(p, vec2(0.36, 0.42), vec2(0.42, -0.50), 0.080)), barra(p, vec2(-0.52, 0.46), vec2(0.54, 0.50), 0.070));
	if (miolo > 0.01) s = max(s, barra(p, vec2(-0.02, 0.20), vec2(0.02, mix(0.20, -0.36, miolo)), 0.066));
	float sinal = smoothstep(-0.005, 0.03, s + 0.014 * (g - 0.5)) * smoothstep(0.55, 1.0, feito);
	float k = max(anel, sinal), come = smoothstep(vida - 0.10, vida + 0.10, g * 0.92 + 0.04);
	k *= 1.0 - come * step(vida, 0.995);
	vec3 c = mix(mal, azul, smoothstep(0.25, 0.7, vida));
	float pulsa = 0.85 + 0.15 * sin(TIME * mix(9.0, 2.0, vida));
	ALBEDO = c * (1.25 + 1.6 * brilho + 0.5 * g) * pulsa + vec3(0.25, 0.4, 0.55) * brilho;
	ALPHA = clamp(k * apaga, 0.0, 1.0);
}
