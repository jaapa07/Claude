shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;
// Letras de tinta que sobem em espiral da página. Cada instância calcula o próprio caminho (sem custo de CPU).
uniform sampler2D letras : filter_linear_mipmap;
uniform float forca : hint_range(0.0, 1.0) = 1.0;
uniform float alto = 2.0;
uniform float raio = 0.55;
uniform float tam = 0.10;
varying float v_f; varying float v_k;

void vertex() {
	float s = INSTANCE_CUSTOM.x; float f = fract(TIME * mix(0.28, 0.55, INSTANCE_CUSTOM.y) + s); float a = s * 47.0 + f * mix(3.0, 6.5, INSTANCE_CUSTOM.z); float r = raio * mix(0.14, 1.0, pow(f, 0.8)) * mix(0.55, 1.0, INSTANCE_CUSTOM.y);
	vec3 c = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz + vec3(cos(a) * r, f * alto + 0.03, sin(a) * r); float e = tam * mix(0.6, 1.25, INSTANCE_CUSTOM.z) * smoothstep(0.0, 0.15, f) * (1.0 - smoothstep(0.65, 1.0, f)) * smoothstep(s * 0.8, s * 0.8 + 0.2, forca * 1.01);
	float g = sin(TIME * 2.0 + s * 30.0) * 0.5; vec2 v = VERTEX.xy; v = vec2(cos(g) * v.x - sin(g) * v.y, sin(g) * v.x + cos(g) * v.y); vec3 w = c + (INV_VIEW_MATRIX[0].xyz * v.x + INV_VIEW_MATRIX[1].xyz * v.y) * e;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0); float n = floor(INSTANCE_CUSTOM.w * 15.99); UV = (UV + vec2(mod(n, 4.0), floor(n / 4.0))) * 0.25; v_f = f; v_k = INSTANCE_CUSTOM.z;
}

void fragment() {
	float a = texture(letras, UV).a; vec3 c = mix(vec3(0.93, 0.99, 1.0), vec3(0.30, 0.66, 1.0), smoothstep(0.05, 0.55, v_f)); c = mix(c, vec3(0.05, 0.08, 0.42), smoothstep(0.55, 0.95, v_f) * step(0.45, v_k));
	ALBEDO = c; ALPHA = smoothstep(0.25, 0.6, a) * (1.0 - smoothstep(0.80, 1.0, v_f));
}
