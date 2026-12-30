shader_type canvas_item;
// O Traço Vivo: tinta molhada até `valor`; dali para a frente o traço já secou e sobram só as cerdas.
uniform float valor = 1.0;
uniform float nivel = 1.0;
uniform vec4 cor : source_color = vec4(0.25, 0.55, 1.0, 1.0);
uniform vec2 trecho = vec2(0.02, 0.95);
float acaso(vec2 p) { return fract(sin(dot(p, vec2(91.7, 47.3))) * 43758.5); }
float liso(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(acaso(i), acaso(i + vec2(1.0, 0.0)), f.x), mix(acaso(i + vec2(0.0, 1.0)), acaso(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	float a = texture(TEXTURE, UV).a; float x = (UV.x - trecho.x) / (trecho.y - trecho.x);
	float fio = liso(vec2(x * 3.0, UV.y * 34.0)) * 0.65 + liso(vec2(x * 9.0 + 4.0, UV.y * 70.0)) * 0.35;
	float beira = valor + (fio - 0.5) * 0.16; float molhado = smoothstep(0.03, -0.03, x - beira); float seco = smoothstep(0.50, 0.66, fio) * 0.55;
	float brilha = exp(-pow((x - beira) / 0.05, 2.0)) * step(valor, 0.995); float veio = liso(vec2(x * 5.0 - TIME * (0.4 + 0.35 * nivel), UV.y * 9.0));
	vec3 c = mix(cor.rgb * 0.62, cor.rgb * 1.12, smoothstep(0.95, 0.15, UV.y)); c = mix(c, vec3(1.0), smoothstep(0.62, 0.95, veio) * 0.16 * nivel); c = mix(c, vec3(1.0), brilha * 0.75);
	COLOR = vec4(mix(cor.rgb * 0.75, c, molhado), a * mix(seco, 1.0, molhado) * COLOR.a);
}
