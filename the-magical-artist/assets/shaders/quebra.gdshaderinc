// Alma quebrada: o corpo em cacos (tools/arte/moradores.py, cacos()).
// COLOR.b = sorteio do caco (> 0.78 solto, > 0.94 perdido), COLOR.a = para que lado ele sai, UV2.x = distância até a fenda (4 cm = 1), UV2.y = caco do rosto.
uniform float sombra : hint_range(0.0, 1.0) = 0.0;        // 1 = só a sombra corrompida da pessoa, 0.45 = colada com tinta, 0 = inteira
uniform float sem_rosto : hint_range(0.0, 1.0) = 0.0;     // 1 = os cacos do rosto foram levados

uniform float fumaca : hint_range(0.0, 1.0) = 1.0;        // 1 = os pés da sombra se perdem em fumaça; 0 = quem está deitado ou sentado aparece inteiro

const vec3 ROXO = vec3(0.34, 0.05, 1.0);
const vec3 SANGUE = vec3(1.0, 0.03, 0.16);
const vec3 AZUL = vec3(0.05, 0.36, 1.0);
const vec3 OURO = vec3(1.0, 0.62, 0.16);

vec3 pedaco(vec3 v, float r, float ang, float rosto, float t) {
	float a = ang * 6.2831853, q = sombra, u = fract(r * 91.0), s = t * (0.6 + 0.5 * u) + r * 61.0;
	vec3 d = vec3(sin(a), 0.0, cos(a));
	if (rosto > 0.5) {
		if (sem_rosto > 0.985) return vec3(0.0, -80.0, 0.0);
		float k = sem_rosto * sem_rosto;
		return v + (d * (0.35 + 0.5 * u) + vec3(sin(s) * 0.05, 0.10 + 0.25 * fract(r * 53.0), 0.10)) * k;
	}
	if (r > 0.94 && q > 0.30 + 0.25 * u) return vec3(0.0, -80.0, 0.0);
	float solto = smoothstep(0.76, 0.79, r);
	vec3 o = d * (0.001 + 0.013 * fract(r * 37.0)) * q;
	o += solto * q * q * (d * (0.030 + 0.075 * u) + vec3(0.0, 0.015 + 0.06 * fract(r * 53.0), 0.0) + vec3(sin(s), sin(s * 1.3 + 1.0) * 1.4, cos(s * 0.9)) * 0.010);
	return v + o;
}

// Luz que vaza das fendas: corrompida enquanto é sombra, azul quando a tinta segura os cacos, ouro no instante em que se fecham.
vec3 cor_da_fenda(float brasa, float t) {
	vec3 mal = mix(ROXO, SANGUE, smoothstep(0.42, 0.66, brasa + 0.10 * sin(t * 1.7)));
	vec3 c = mix(AZUL, mal, smoothstep(0.52, 0.85, sombra));
	return mix(OURO, c, smoothstep(0.02, 0.30, sombra));
}
