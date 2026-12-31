uniform sampler2D ossos : filter_nearest, repeat_disable;   // x = osso * 3 + linha, y = quadro (os movimentos, um embaixo do outro: FestivalCrowd.DANCAS)
uniform float fase = 0.0;                    // batidas do tambor
uniform float acento = 0.0;
uniform float quadros = 24.0;
uniform float danca = 1.0;                   // 0 = todos parados e olhando
uniform float folego = 0.0;                  // segundos, para quem não segue o tambor: parados e conversando
mat4 _um(float b, int y) { int x = int(b + 0.5) * 3; vec4 a = texelFetch(ossos, ivec2(x, y), 0), c = texelFetch(ossos, ivec2(x + 1, y), 0), d = texelFetch(ossos, ivec2(x + 2, y), 0); return mat4(vec4(a.x, c.x, d.x, 0.0), vec4(a.y, c.y, d.y, 0.0), vec4(a.z, c.z, d.z, 0.0), vec4(a.w, c.w, d.w, 1.0)); }
mat4 _todos(vec4 b, vec4 w, int y) { return _um(b.x, y) * w.x + _um(b.y, y) * w.y + _um(b.z, y) * w.z; }
mat4 _em(vec4 b, vec4 w, int linha, float u) { float v = fract(u) * quadros; int i = int(v), n = int(quadros), base = linha * n; float f = v - float(i); return _todos(b, w, base + i) * (1.0 - f) + _todos(b, w, base + (i + 1) % n) * f; }
// q.y = atraso, q.w = movimento (0 e 1 danças, 2 parado, 3 palmas, 4 conversa). Quem não segue o tambor tem o seu próprio ritmo.
mat4 osso(vec4 b, vec4 w, vec4 q) {
	w /= max(w.x + w.y + w.z, 0.001); int k = int(q.w + 0.5); float so = folego * (0.85 + 0.30 * fract(q.y * 37.0)) + q.y * 23.0;
	if (danca < 0.001 || k == 2) return _em(b, w, 2, so * 0.22);
	mat4 m = _em(b, w, k, k == 4 ? so * 0.31 : fase * 0.25 + q.y); if (danca < 0.999) m = m * danca + _em(b, w, 2, so * 0.22) * (1.0 - danca);
	return m;
}
