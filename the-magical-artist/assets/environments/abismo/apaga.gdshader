shader_type canvas_item;
// A lembrança entregue (capítulo 29): a cor sai por onde o dedo passa, e fica o papel, macio.
uniform sampler2D mapa : filter_linear, hint_default_black;
uniform vec4 janela = vec4(0.0, 0.0, 1.0, 1.0);
uniform float fim = 0.0;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	vec2 q = janela.xy + UV * janela.zw; vec3 c = texture(TEXTURE, q).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)), g = n2(UV * vec2(46.0, 24.0)) * 0.62 + n2(UV * vec2(170.0, 88.0)) * 0.38;
	float d = texture(mapa, UV).r, k = max(smoothstep(0.30, 0.62, d + (g - 0.5) * 0.5 * smoothstep(0.0, 0.2, d)), smoothstep(g * 0.8, g * 0.8 + 0.2, fim)); vec2 v = UV * (1.0 - UV);
	c *= 0.62 + 0.38 * smoothstep(0.0, 0.20, v.x * v.y * 4.0); vec3 papel = vec3(0.90, 0.865, 0.79) * (0.965 + 0.05 * g);
	vec3 marca = mix(papel, papel * 0.90, smoothstep(0.55, 0.15, l) * (1.0 - fim * 0.85));          // um resto do desenho, até o último instante
	COLOR = vec4(mix(c, marca, k) + vec3(0.10, 0.30, 0.85) * 4.0 * k * (1.0 - k) * (1.0 - fim) * 0.5, 1.0);
}
