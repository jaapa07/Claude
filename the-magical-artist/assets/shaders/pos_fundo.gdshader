shader_type spatial;
render_mode unshaded, shadows_disabled, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled;
// Profundidade de campo do mundo: longe do plano do jogo a imagem amolece como aguada; perto demais, também.
// É o primeiro transparente a ser desenhado: efeitos, bruma e personagens de tinta ficam nítidos por cima.
uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D prof : hint_depth_texture, repeat_disable, filter_nearest;
uniform float plano = 11.0;          // distância da câmera ao plano do jogo
uniform vec2 longe = vec2(4.5, 30.0);   // onde começa e onde chega ao máximo, além do plano
uniform vec2 perto = vec2(3.2, 7.5);    // idem, para o que passa na frente
uniform float raio = 5.0;            // em pixels de uma tela de 1080 linhas
uniform float ao_longe = 0.46;       // o fundo é pintura: amolece pouco, para se ver o traço

void vertex() { POSITION = vec4(VERTEX.xy * 2.0, 1.0, 1.0); }

float metros(float z, mat4 inv) { vec4 v = inv * vec4(0.0, 0.0, z * 2.0 - 1.0, 1.0); return -v.z / v.w; }

void fragment() {
	float d = metros(textureLod(prof, SCREEN_UV, 0.0).r, INV_PROJECTION_MATRIX);
	float f = max(sqrt(smoothstep(longe.x, longe.y, d - plano)) * ao_longe, smoothstep(perto.x, perto.y, plano - d));
	if (f < 0.02) discard;
	vec2 px = raio * f * VIEWPORT_SIZE.y / 1080.0 / VIEWPORT_SIZE;
	vec3 c = textureLod(tela, SCREEN_UV, 0.0).rgb; float s = 1.0;
	for (int i = 0; i < 14; i++) {
		float r = sqrt((float(i) + 0.7) / 14.0), a = float(i) * 2.39996;
		vec2 u = SCREEN_UV + vec2(cos(a), sin(a)) * r * px;
		float w = step(d - 1.5, metros(textureLod(prof, u, 0.0).r, INV_PROJECTION_MATRIX)) * 0.96 + 0.04;     // o que está nítido na frente não vaza para o fundo
		c += textureLod(tela, u, 0.0).rgb * w; s += w;
	}
	ALBEDO = c / s;
	ALPHA = 1.0;
}
