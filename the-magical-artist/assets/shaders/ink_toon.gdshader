shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;   // a sombra já traz o tom ambiente (luz com sombra soma em sRGB)
// Personagens e invocações: cor chapada em dois tons. Também faz o desenho 2D ganhar volume e se desfazer.
#include "res://assets/shaders/ink.gdshaderinc"
#include "res://assets/shaders/quebra.gdshaderinc"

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
varying float v_alt;
varying vec2 v_fenda;

void vertex() {
	vec3 vt = VERTEX;
	v_fenda = vec2(1.0, 0.0);
	if (sombra > 0.001 || sem_rosto > 0.001) { vt = pedaco(VERTEX, COLOR.b, COLOR.a, UV2.y, TIME); v_fenda = UV2; }
	vec3 w = (MODEL_MATRIX * vec4(vt, 1.0)).xyz;
	vec3 f = INV_VIEW_MATRIX[2].xyz;
	w -= f * dot(w - pivo, f) * chato * 0.985;
	v_wp = w;
	v_ao = COLOR.r;
	v_alt = w.y - MODEL_MATRIX[3].y;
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
	vec3 fenda = vec3(0.0);
	if (sombra > 0.001 || sem_rosto > 0.001) {
		float f1 = texture(ink_tex, v_wp.xy * 0.55 + vec2(TIME * 0.015, -TIME * 0.05)).r, f2 = texture(ink_tex, v_wp.xy * 1.4 + vec2(-TIME * 0.02, -TIME * 0.09)).a;
		float fumo = f1 * 0.7 + f2 * 0.3;
		if (sombra > 0.6 && fumo + v_alt * 3.4 < smoothstep(0.6, 1.0, sombra) * 0.60) discard;                  // os pés se perdem em fumaça
		vec3 s = mix(vec3(0.020, 0.020, 0.072), vec3(0.090, 0.090, 0.330), clamp(smoothstep(0.38, 0.72, fumo) * 0.45 + lum(c.rgb) * 0.70, 0.0, 1.0));
		c.rgb = mix(c.rgb, s, smoothstep(0.0, 1.0, sombra) * 0.98);
		float d = v_fenda.x * 0.04, l = 0.0016 + 0.0050 * f2 * f2, k = smoothstep(0.0, 0.22, max(sombra, sem_rosto * 0.25));
		float risco = 1.0 - smoothstep(l * 0.45, l, d);
		c.rgb *= 1.0 - 0.65 * k * smoothstep(0.022, 0.002, d);
		fenda = cor_da_fenda(f1, TIME) * (risco * 1.30 + exp(-d / 0.0060) * 0.22) * k * mix(0.50, 1.0, smoothstep(0.45, 0.95, sombra)) * (0.75 + 0.35 * sin(TIME * 2.1 + v_wp.y * 5.0));
	}
	v_quente = smoothstep(0.04, 0.22, c.r - c.b);
	ALBEDO = mix(c.rgb, vec3(1.0), flash);
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0);
	vec3 up = (VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
	EMISSION = rim.rgb * rim.a * smoothstep(0.58, 0.74, fr) * smoothstep(-0.2, 0.6, dot(NORMAL, up)) * (1.0 - desenho) * mix(vec3(1.0), c.rgb, 0.5)
		+ brilho.rgb * brilho.a + vec3(flash)
		+ fenda + mix(vec3(0.10, 0.22, 1.0), ROXO, smoothstep(0.5, 0.9, sombra)) * sombra * smoothstep(0.55, 0.95, fr) * 0.55;
	ROUGHNESS = 1.0;
}

void light() {
	float k = dot(NORMAL, LIGHT) * 0.5 + 0.5;
	if (LIGHT_IS_DIRECTIONAL) {
		k = k * mix(0.45, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_ao) * 0.30;
		float l = smoothstep(limiar - 0.025, limiar + 0.025, k) * mix(1.0, sol_filtrado(v_wp, 0.0), 0.55);
		float h = mix(1.0, smoothstep(0.35, 0.6, texture(ink_tex, v_wp.xy * 0.6).g), hachura * (1.0 - l));
		DIFFUSE_LIGHT += mix(mix(shade, shade_quente, v_quente) * mix(0.82, 1.0, h), vec3(1.0), l) * LIGHT_COLOR / PI;
	} else {
		DIFFUSE_LIGHT += smoothstep(0.35, 0.75, k) * ATTENUATION * LIGHT_COLOR / PI;
	}
}
