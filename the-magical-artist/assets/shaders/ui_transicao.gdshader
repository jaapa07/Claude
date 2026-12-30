shader_type canvas_item;
// Pinceladas de tinta cobrem a tela, uma depois da outra, e depois são lavadas na mesma ordem.
uniform sampler2D ordem : filter_linear;
uniform float cobre = 0.0;    // 0 a 1
uniform float lava = 0.0;     // 0 a 1
uniform vec4 tinta : source_color = vec4(0.043, 0.047, 0.11, 1.0);
void fragment() {
	float o = 0.0; for (int i = -3; i <= 3; i++) o += texture(ordem, UV + vec2(float(i) * 4.0 / 640.0, 0.0)).r; o /= 7.0;      // a imagem só tem 256 tons: a média ao longo da pincelada tira os degraus
	float a = smoothstep(o - 0.02, o + 0.02, cobre * 1.06 - 0.02) * (1.0 - smoothstep(o - 0.03, o + 0.03, lava * 1.08 - 0.03)); float beira = smoothstep(0.10, 0.0, abs(o - max(cobre, 0.0) * 1.06)) * step(lava, 0.001) * step(cobre, 0.995);
	COLOR = vec4(tinta.rgb + vec3(0.06, 0.14, 0.36) * beira, a);
}
