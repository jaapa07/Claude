uniform sampler2D ossos : filter_nearest, repeat_disable;   // x = osso * 3 + linha, y = quadro (três movimentos, um embaixo do outro)
uniform float fase = 0.0;                    // batidas do tambor
uniform float acento = 0.0;
uniform float quadros = 24.0;
uniform float danca = 1.0;                   // 0 = todos parados e olhando
mat4 _um(float b, int y) { int x = int(b + 0.5) * 3; vec4 a = texelFetch(ossos, ivec2(x, y), 0), c = texelFetch(ossos, ivec2(x + 1, y), 0), d = texelFetch(ossos, ivec2(x + 2, y), 0); return mat4(vec4(a.x, c.x, d.x, 0.0), vec4(a.y, c.y, d.y, 0.0), vec4(a.z, c.z, d.z, 0.0), vec4(a.w, c.w, d.w, 1.0)); }
mat4 _todos(vec4 b, vec4 w, int y) { return _um(b.x, y) * w.x + _um(b.y, y) * w.y + _um(b.z, y) * w.z; }
mat4 osso(vec4 b, vec4 w, vec4 q) {
	w /= max(w.x + w.y + w.z, 0.001); float volta = fract((fase * 0.25 + q.y) * (q.w > 1.5 ? 0.5 : 1.0)) * quadros; int i = int(volta), n = int(quadros), base = int(q.w + 0.5) * n; float f = volta - float(i);
	mat4 m = _todos(b, w, base + i) * (1.0 - f) + _todos(b, w, base + (i + 1) % n) * f;
	if (danca < 0.999) m = m * danca + _todos(b, w, 2 * n) * (1.0 - danca);
	return m;
}
