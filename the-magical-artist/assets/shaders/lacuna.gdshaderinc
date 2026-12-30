// O que o Sakray pinta no mundo: cada parte chega quando a tinta passa por ela. Medidas no espaço da peça.
uniform int que = 0;                           // 0 ponte, 1 degrau, 2 lanterna
uniform vec2 feito = vec2(0.0);                // quanto já foi pintado: x = primeira parte, y = segunda
uniform float sentido = 1.0;                   // 1 = pintou da esquerda para a direita
uniform float esboco : hint_range(0.0, 1.0) = 1.0;

/// Leva o vértice ao lugar. `d` diz quanto a tinta já passou daqui: negativo = ainda é esboço.
vec3 encaixa(vec3 v, out float d) {
	if (que == 0) {
		float u = v.x / 2.8, piso = 0.55 * (1.0 - u * u), cima = step(piso + 0.10, v.y);
		float tabua = clamp(floor((u + 1.0) * 6.0 + 0.5) / 12.0, 0.0, 1.0);
		float q = mix(tabua, clamp(u * 0.5 + 0.5, 0.0, 1.0), cima);
		q = sentido > 0.0 ? q : 1.0 - q;
		q = mix(q, 1.0 - q, cima);                                            // o corrimão volta pelo outro lado
		d = mix(feito.x, feito.y, cima) * 1.42 - 0.02 - q;
		float k = clamp(d / 0.17, 0.0, 1.0), salto = (1.0 - k) * (1.0 - k) * step(0.0, d);
		v.y += (1.0 - cima) * (salto * 0.55 + sin(k * 3.14159) * step(0.0, d) * -0.07);
		return v;
	}
	float q = que == 1 ? clamp(v.x / 2.8 + 0.5, 0.0, 1.0) : 0.0;
	q = sentido > 0.0 ? q : 1.0 - q;
	d = feito.x * 1.42 - 0.02 - q;
	return v;
}
