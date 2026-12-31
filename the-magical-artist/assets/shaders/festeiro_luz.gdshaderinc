// O fim comum a quem está perto (com esqueleto) e ao povo em grupo.
void fragment() {
	float corte = 1.0;
	if (some > 0.001) { corte = texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4 - some * 1.08 + 0.04; if (corte < 0.0) discard; }
#ifdef POVO
	vec3 pano = v_pano, estampa = v_estampa; float tinta = tinta_povo;
#endif
	float fr = 1.0 - max(dot(NORMAL, VIEW), 0.0); vec3 luz; vec3 c = veste(UV, v_wp, v_alto, pano, estampa, tinta, fr, luz);
	c = mix(TINTA, c, smoothstep(0.0, 0.10, corte));
#ifdef POVO
	c = mix(c, vec3(0.020, 0.012, 0.060), smoothstep(0.66, 0.80, fr) * 0.85);              // o contorno, sem gastar outra passada
#endif
	float claro = luz_se_noite(v_wp);
	c = mix(c, mix(c * vec3(0.50, 0.58, 1.0) + vec3(0.006, 0.008, 0.040), c * luz_cor.rgb, claro), noite);
	ALBEDO = mix(c, vec3(1.0), flash); ROUGHNESS = 1.0;
	vec3 costas = (VIEW_MATRIX * vec4(0.66, 0.46, -0.60, 0.0)).xyz;
	EMISSION = luz + vec3(flash) + vec3(1.0, 0.62, 0.34) * smoothstep(0.50, 0.64, fr) * smoothstep(0.16, 0.48, dot(NORMAL, costas)) * 0.45 * (0.15 + c) * smoothstep(0.4, 0.8, v_ao);
}
void light() {
	if (LIGHT_IS_DIRECTIONAL) {
		float k = (dot(NORMAL, LIGHT) * 0.5 + 0.5) * mix(0.45, 1.0, clamp(ATTENUATION, 0.0, 1.0)) - (1.0 - v_ao) * 0.30; float l = smoothstep(0.445, 0.495, k);
		vec3 s = vec3(0.60, 0.56, 0.80) * mix(0.80, 1.0, smoothstep(0.17, 0.25, k));
		DIFFUSE_LIGHT += mix(s, vec3(1.0), l) * LIGHT_COLOR / PI;
	} else { DIFFUSE_LIGHT += smoothstep(0.35, 0.75, dot(NORMAL, LIGHT) * 0.5 + 0.5) * ATTENUATION * LIGHT_COLOR / PI; }
}
