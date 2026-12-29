shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;   // a sombra já traz o tom ambiente (luz com sombra soma em sRGB)
// Personagens e invocações: cor chapada em dois tons. Também faz o desenho 2D ganhar volume e se desfazer.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_white;
uniform vec4 tint : source_color = vec4(1.0);
uniform vec3 shade : source_color = vec3(0.60, 0.64, 0.82);       // sombra de cores frias
uniform vec3 shade_quente : source_color = vec3(0.86, 0.70, 0.68); // pele, ouro, couro e papel
uniform float limiar = 0.47;
uniform vec4 rim : source_color = vec4(0.75, 0.85, 1.0, 0.55);
uniform vec4 brilho : source_color = vec4(0.0);          // cor emissiva somada (a = força)
uniform float hachura = 0.0;
uniform float desenho : hint_range(0.0, 1.0) = 0.0;       // 1 = só tinta no papel
uniform float chato : hint_range(0.0, 1.0) = 0.0;         // 1 = achatado de frente para a câmera
uniform float some : hint_range(0.0, 1.0) = 0.0;          // 1 = desfeito em tinta
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec3 pivo = vec3(0.0);
uniform vec2 uv_off = vec2(0.0);

varying float v_ao;
varying float v_quente;
varying vec3 v_wp;

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec3 f = INV_VIEW_MATRIX[2].xyz;
	w -= f * dot(w - pivo, f) * chato * 0.985;
	v_wp = w;
	v_ao = COLOR.r;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	vec4 c = texture(tex, UV + uv_off) * tint;
	if (some > 0.001) {
		float n = texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4;
		float k = n - some * 1.08 + 0.04;
		if (k < 0.0) discard;
		c.rgb = mix(TINTA, c.rgb, smoothstep(0.0, 0.10, k));
	}
	if (desenho > 0.0) {
		vec3 p = a_lapis(c.rgb, v_wp.xy * 0.55, 1.0 - v_ao);
		c.rgb = mix(c.rgb, p, desenho);
	}
	v_quente = smoothstep(0.04, 0.22, c.r - c.b);
	ALBEDO = mix(c.rgb, vec3(1.0), flash);
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0);
	vec3 up = (VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
	EMISSION = rim.rgb * rim.a * smoothstep(0.58, 0.74, fr) * smoothstep(-0.2, 0.6, dot(NORMAL, up)) * (1.0 - desenho) * mix(vec3(1.0), c.rgb, 0.5)
		+ brilho.rgb * brilho.a + vec3(flash);
	ROUGHNESS = 1.0;
}

void light() {
	float k = dot(NORMAL, LIGHT) * 0.5 + 0.5;
	if (LIGHT_IS_DIRECTIONAL) {
		k = k * mix(0.45, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_ao) * 0.30;
		float l = smoothstep(limiar - 0.025, limiar + 0.025, k);
		float h = mix(1.0, smoothstep(0.35, 0.6, texture(ink_tex, v_wp.xy * 0.6).g), hachura * (1.0 - l));
		DIFFUSE_LIGHT += mix(mix(shade, shade_quente, v_quente) * mix(0.82, 1.0, h), vec3(1.0), l) * LIGHT_COLOR / PI;
	} else {
		DIFFUSE_LIGHT += smoothstep(0.35, 0.75, k) * ATTENUATION * LIGHT_COLOR / PI;
	}
}
