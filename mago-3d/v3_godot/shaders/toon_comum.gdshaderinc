// Núcleo do sombreamento toon do RPG Arcano (incluído por toon.gdshader e toon_duplo.gdshader).
// 4 faixas de luz com borda suave, rim de luz, mapa normal, cor de vértice e transformação de UV (KHR_texture_transform).
uniform vec4 cor : source_color = vec4(1.0);
uniform bool usar_textura = false;
uniform sampler2D textura : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform bool usar_normal = false;
uniform sampler2D mapa_normal : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float forca_normal = 1.0;
uniform bool usar_cor_vertice = false;
uniform vec3 uv_escala = vec3(1.0);
uniform vec3 uv_desloc = vec3(0.0);
uniform vec4 emissao : source_color = vec4(0.0, 0.0, 0.0, 1.0);
uniform vec4 realce : source_color = vec4(0.0, 0.0, 0.0, 1.0); // brilho de dano/acerto
uniform float vento = 0.0; // balanço (metros por metro de altura)
uniform float brilho_proprio = 0.0; // quanto da própria cor a peça emite
uniform float faixas : hint_range(2.0, 6.0) = 4.0;
uniform float sombra_minima : hint_range(0.0, 1.0) = 0.12;
uniform float forca_rim : hint_range(0.0, 1.0) = 0.3;

varying vec2 uv_t;

void vertex() {
	uv_t = UV * uv_escala.xy + uv_desloc.xy;
	if (vento > 0.0) {
		vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
		float f = sin(TIME * 1.7 + w.x * 0.32 + w.z * 0.27) + 0.5 * sin(TIME * 3.9 + w.x * 1.1);
		VERTEX.x += f * vento * max(VERTEX.y, 0.0);
		VERTEX.z += f * vento * 0.5 * max(VERTEX.y, 0.0);
	}
}

void fragment() {
	vec4 base = cor;
	if (usar_textura) {
		base *= texture(textura, uv_t);
	}
	if (usar_cor_vertice) {
		base.rgb *= COLOR.rgb;
	}
	ALBEDO = base.rgb;
	ROUGHNESS = 1.0;
	if (usar_normal) {
		NORMAL_MAP = texture(mapa_normal, uv_t).rgb;
		NORMAL_MAP_DEPTH = forca_normal;
	}
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION = emissao.rgb + base.rgb * brilho_proprio + realce.rgb + vec3(1.0, 0.95, 0.85) * fres * forca_rim * base.rgb * 0.6;
}

void light() {
	float luz = clamp(dot(NORMAL, LIGHT), 0.0, 1.0) * ATTENUATION;
	float b = luz * faixas;
	float degrau = (floor(b) + smoothstep(0.45, 0.55, fract(b))) / faixas;
	degrau = mix(sombra_minima, 1.0, degrau);
	DIFFUSE_LIGHT += degrau * LIGHT_COLOR / PI;
}
