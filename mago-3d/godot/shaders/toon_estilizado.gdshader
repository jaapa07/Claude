// Sombreamento toon do RPG Arcano: 4 faixas de luz, borda iluminada (rim) e sombras suaves recebidas.
// Mesmo visual da versão web (gradiente 66/124/184/220 e rim 0,3).
shader_type spatial;
render_mode specular_disabled;

uniform vec4 cor : source_color = vec4(1.0);
uniform bool usar_textura = false;
uniform sampler2D textura : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float faixas : hint_range(2.0, 6.0) = 4.0;
uniform float sombra_minima : hint_range(0.0, 1.0) = 0.12;
uniform vec4 cor_rim : source_color = vec4(1.0, 0.95, 0.85, 1.0);
uniform float forca_rim : hint_range(0.0, 1.0) = 0.3;

void fragment() {
	vec4 base = cor;
	if (usar_textura) {
		base *= texture(textura, UV);
	}
	ALBEDO = base.rgb;
	ROUGHNESS = 1.0;
	// rim aplicado como emissão discreta: contorno de luz contra o céu
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION = cor_rim.rgb * fres * forca_rim * base.rgb;
}

void light() {
	// faixas com borda levemente suavizada (sem serrilhado); ATTENUATION já inclui a sombra
	float luz = clamp(dot(NORMAL, LIGHT), 0.0, 1.0) * ATTENUATION;
	float b = luz * faixas;
	float degrau = (floor(b) + smoothstep(0.45, 0.55, fract(b))) / faixas;
	degrau = mix(sombra_minima, 1.0, degrau);
	DIFFUSE_LIGHT += degrau * LIGHT_COLOR / PI;
}
