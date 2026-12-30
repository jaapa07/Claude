shader_type canvas_item;
// Um portão do cerco no painel, num desenho só: o anel é o selo que ainda segura, as duas folhas ficam no meio e pendem quando caem.
uniform float selo = 1.0;      // 0 a 1
uniform float bate = 0.0;      // 1 = apanhando agora
uniform float caido = 0.0;
uniform float quer = 0.0;      // 1 = a história pede um toque aqui
uniform vec4 papel : source_color = vec4(0.96, 0.91, 0.78, 1.0);

float caixa(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void fragment() {
	vec2 p = (UV - 0.5) * 124.0; float r = length(p); float pisca = 0.5 + 0.5 * sin(TIME * 11.0); vec4 c = vec4(0.0);
	float brasa = max(bate, caido) * (0.18 + 0.34 * pisca) * (1.0 - smoothstep(43.0, 47.0, r)); c = vec4(1.0, 0.28, 0.2, brasa);
	float anel = 1.0 - smoothstep(4.0, 5.2, abs(r - 36.0)); float a = fract(atan(p.x, -p.y) / 6.28318 + 1.0); float cheio = 1.0 - smoothstep(selo - 0.004, selo + 0.004, a); if (selo > 0.995) cheio = 1.0; if (selo <= 0.0) cheio = 0.0;
	vec3 tinta = mix(vec3(0.76, 0.24, 1.0), vec3(0.29, 0.63, 1.0), smoothstep(0.25, 0.65, selo)); vec4 cor = mix(vec4(papel.rgb, 0.22), vec4(tinta, 1.0), cheio); c = mix(c, vec4(cor.rgb, max(cor.a, c.a)), anel);
	for (int i = 0; i < 2; i++) {
		float s = i == 0 ? -1.0 : 1.0; vec2 q = p - vec2(10.5 * s, 4.0 * caido); float g = 0.55 * s * caido; q = mat2(vec2(cos(g), -sin(g)), vec2(sin(g), cos(g))) * q; float d = caixa(q, vec2(9.0, 18.5));
		vec3 mad = mix(vec3(0.54, 0.35, 0.20), vec3(0.36, 0.29, 0.35), caido); float ferro = min(min(abs(q.y - 10.0), abs(q.y + 10.0)), abs(q.y)); mad = mix(vec3(0.09, 0.07, 0.16), mad, smoothstep(1.2, 2.0, ferro) * (1.0 - smoothstep(-3.0, -2.0, d))); c = mix(c, vec4(mad, 1.0), 1.0 - smoothstep(-0.5, 0.7, d));
	}
	float q2 = quer * (1.0 - smoothstep(2.6, 4.0, abs(r - 51.0 - 5.0 * sin(TIME * 6.0)))); c = mix(c, vec4(1.0, 0.88, 0.54, 1.0), q2);
	COLOR = vec4(c.rgb, c.a * COLOR.a);
}
