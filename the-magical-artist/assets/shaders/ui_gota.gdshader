shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Gotas de cor do caminho. COLOR = a cor; INSTANCE_CUSTOM: x = sorteio, y = 1 parada no ar, z = 1 dourada, w = 1 vaga-lume.
#include "res://assets/shaders/mundo.gdshaderinc"
varying vec2 v_u;
varying vec3 v_c;
varying vec2 v_k;
varying vec2 v_vaga;
void vertex() {
	float e = length(MODEL_MATRIX[0].xyz); vec3 p = MODEL_MATRIX[3].xyz; float t = TIME * 2.6 + INSTANCE_CUSTOM.x * 6.2832 + p.x * 0.7;
	p.y += sin(t) * 0.075 * INSTANCE_CUSTOM.y;
	if (INSTANCE_CUSTOM.w > 0.5) { p += vec3(0.34 * sin(t * 0.31), 0.20 * sin(t * 0.47 + 2.0), 0.16 * cos(t * 0.23)) * INSTANCE_CUSTOM.y; }
	v_vaga = vec2(INSTANCE_CUSTOM.w, mix(1.0, 0.30 + 0.70 * smoothstep(-0.55, 0.35, sin(t * 0.55 + p.z * 3.0)), INSTANCE_CUSTOM.y));
	float l = 1.0 + 0.09 * sin(t * 2.0 + 1.0); vec4 q = VIEW_MATRIX * vec4(p, 1.0); q.xy += VERTEX.xy * vec2(l, 2.0 - l) * e * 1.5;
	v_u = VERTEX.xy * 3.0; v_c = COLOR.rgb; v_k = vec2(INSTANCE_CUSTOM.z, fract(t * 0.16));
	POSITION = PROJECTION_MATRIX * q;
}
void fragment() {
	if (v_vaga.x > 0.5) { float d = length(v_u); float nucleo = 1.0 - smoothstep(0.20, 0.32, d); float halo = pow(max(1.0 - d / 1.5, 0.0), 1.7) * 0.95 * v_vaga.y; if (max(nucleo, halo) < 0.02) discard; ALBEDO = mix(v_c, vec3(1.0, 1.0, 0.82), nucleo * v_vaga.y); ALPHA = max(nucleo * (0.35 + 0.65 * v_vaga.y), halo); }
	else {
	vec2 q = v_u + vec2(0.0, 0.22); float y = clamp(q.y / 1.12, 0.0, 1.0), w = 0.66 * (1.0 - y * y) * (1.0 - 0.42 * y);      // redonda embaixo, a ponta para cima
	float r = q.y < 0.0 ? length(q) / 0.66 : abs(q.x) / max(w, 0.001);
	float fora = q.y < 0.0 ? length(q) - 0.66 : (q.y > 1.12 ? length(q - vec2(0.0, 1.12)) : (abs(q.x) - w) * 0.8);
	float brilho = smoothstep(0.42, 0.0, fora) * 0.30 * (1.0 + v_k.x);
	if (fora > 0.10 && brilho < 0.03) discard;
	vec3 c = mix(v_c, v_c * vec3(0.62, 0.55, 0.78), smoothstep(-0.05, 0.55, -q.y + abs(q.x) * 0.5));                      // meia-lua escura embaixo
	c = mix(c, vec3(1.0), smoothstep(0.17, 0.13, length((q - vec2(-0.22, 0.10)) * vec2(1.0, 0.62))) * 0.95);                // reflexo
	c = mix(c, vec3(1.0), (1.0 - smoothstep(0.0, 0.06, abs(q.x + q.y * 0.6 + 2.0 - v_k.y * 6.0))) * 0.55);                  // um brilho que passa de vez em quando
	float borda = smoothstep(0.0, 0.03, fora + 0.09); c = mix(c, v_k.x > 0.5 ? vec3(0.24, 0.10, 0.01) : vec3(0.03, 0.03, 0.10), borda);
	float dentro = 1.0 - smoothstep(0.02, 0.05, fora);
	ALBEDO = pow(pow(mix(v_c * 1.1, c, dentro), vec3(1.0 / 2.2)) * mix(escuro(), 1.0, 0.6), vec3(2.2)); ALPHA = max(dentro, brilho * (1.0 - dentro));
}
}
