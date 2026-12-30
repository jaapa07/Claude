shader_type canvas_item;
render_mode unshaded;
// A pena termina o desenho de uma página: por onde o dedo passa, a luz (nível 2) ou o ouro (nível 3) acorda nos traços.
// TEXTURE = o desenho. mapa (tools/ui/veios.py): R veios, G contorno de pincel, B brilho em volta. tinta = onde o dedo já passou.
uniform sampler2D mapa : repeat_disable, filter_linear_mipmap;
uniform sampler2D tinta : repeat_disable, filter_linear;
uniform vec2 folga = vec2(0.026);     // beira que o mapa tem a mais que o desenho
uniform float nivel = 2.0;
uniform float tudo = 0.0;             // 0 a 1: a luz corre do meio e toma o que faltou
uniform float clarao = 0.0;

vec4 sobre(vec4 a, vec3 cor, float al) {
	al = clamp(al, 0.0, 1.0); float t = al + a.a * (1.0 - al);
	return vec4((cor * al + a.rgb * a.a * (1.0 - al)) / max(t, 0.001), t);
}

vec4 acende(vec4 q, vec3 m, float ouro, float forca, float pulso) {
	q = sobre(q, mix(vec3(0.10, 0.52, 1.0), vec3(1.0, 0.62, 0.10), ouro), m.b * 0.66 * forca * pulso);
	q = sobre(q, vec3(0.96, 0.70, 0.20), m.g * 1.25 * forca * ouro);
	q = sobre(q, mix(vec3(0.36, 0.86, 1.0), vec3(1.0, 0.84, 0.38), ouro), m.r * 1.5 * forca * pulso);
	return sobre(q, vec3(0.97, 1.0, 1.0) - ouro * vec3(-0.03, 0.02, 0.17), smoothstep(0.55, 1.0, m.r) * forca);
}

void fragment() {
	vec2 d = (UV - folga) / (1.0 - 2.0 * folga); float dentro = step(0.0, d.x) * step(d.x, 1.0) * step(0.0, d.y) * step(d.y, 1.0);
	vec4 q = texture(TEXTURE, clamp(d, 0.0, 1.0)); q.a *= dentro; vec3 m = texture(mapa, UV).rgb;
	float k = max(smoothstep(0.18, 0.72, texture(tinta, UV).r), smoothstep(0.0, 0.22, tudo * 1.1 - distance(UV, vec2(0.5))) * step(0.001, tudo));
	float pulso = 0.84 + 0.16 * sin(TIME * 4.5 + UV.x * 23.0 - UV.y * 17.0); float beira = 4.0 * k * (1.0 - k); float alto = step(2.5, nivel);
	vec4 antes = alto > 0.5 ? acende(q, m, 0.0, 1.0, pulso) : vec4(mix(vec3(0.42, 0.40, 0.52), q.rgb, 0.42), q.a * 0.58);      // esboço: tinta rala, sem luz
	vec4 depois = acende(q, m, alto, 1.0, pulso); vec4 c = mix(antes, depois, k); c.a = mix(antes.a, depois.a, k);
	c = sobre(c, mix(vec3(0.75, 0.97, 1.0), vec3(1.0, 0.95, 0.72), alto), max(q.a, m.b) * beira * 0.75);
	COLOR = vec4(mix(c.rgb, vec3(1.0), clarao * step(0.02, c.a)), c.a) * vec4(1.0, 1.0, 1.0, COLOR.a);
}
