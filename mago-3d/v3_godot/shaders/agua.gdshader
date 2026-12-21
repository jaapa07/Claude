// Água estilizada: azul mágico, ondulação por mapa normal rolando, borda clara e transparência.
shader_type spatial;
render_mode specular_schlick_ggx, cull_disabled, depth_draw_opaque;

uniform vec4 cor_rasa : source_color = vec4(0.25, 0.70, 0.95, 1.0);
uniform vec4 cor_funda : source_color = vec4(0.06, 0.38, 0.80, 1.0);
uniform vec4 brilho : source_color = vec4(0.10, 0.45, 0.90, 1.0);
uniform sampler2D ondas : hint_normal, filter_linear_mipmap, repeat_enable;
uniform float escala = 0.25;
uniform float velocidade = 0.04;
uniform float opacidade = 0.86;

void fragment() {
	vec3 w = (INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 uv = w.xz * escala;
	vec3 n1 = texture(ondas, uv * 1.9 + vec2(TIME * velocidade, TIME * velocidade * 0.6)).rgb;
	vec3 n2 = texture(ondas, uv * 3.1 - vec2(TIME * velocidade * 0.8, -TIME * velocidade * 0.3)).rgb;
	NORMAL_MAP = normalize(n1 + n2 - 1.0) * 0.5 + 0.5;
	NORMAL_MAP_DEPTH = 0.6;
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.0);
	ALBEDO = mix(cor_funda.rgb, cor_rasa.rgb, fres);
	// riscos de luz na superfície
	float a = sin(w.x * 1.1 + n1.x * 7.0 + TIME * 0.6) * sin(w.z * 1.3 + n2.y * 7.0 - TIME * 0.5);
	float risco = smoothstep(0.88, 0.99, 1.0 - abs(a)) * (1.0 - fres) * 0.35;
	ALBEDO = mix(ALBEDO, vec3(0.75, 0.95, 1.0), risco);
	EMISSION = brilho.rgb * 0.35 + vec3(0.2, 0.3, 0.35) * risco;
	ROUGHNESS = 0.08;
	METALLIC = 0.0;
	ALPHA = mix(opacidade, 1.0, fres * 0.5);
}
