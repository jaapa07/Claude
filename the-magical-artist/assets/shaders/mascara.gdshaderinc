// A máscara de papel da festa, com as rachaduras. As sementes e a ondulação são as mesmas de tools/arte/festeiros.py (cacos da máscara).
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D quadros_mascara : source_color, filter_linear_mipmap;
const vec2 SEM[9] = vec2[9](vec2(0.50, 0.20), vec2(0.27, 0.27), vec2(0.74, 0.30), vec2(0.46, 0.44), vec2(0.20, 0.55), vec2(0.79, 0.58), vec2(0.57, 0.64), vec2(0.35, 0.78), vec2(0.62, 0.88));
vec2 torto(vec2 p) { return p + vec2(0.022 * sin(p.y * 31.0) + 0.012 * sin(p.y * 67.0 + 1.0), 0.022 * sin(p.x * 29.0 + 2.0) + 0.012 * sin(p.x * 71.0)); }
// x = distância até a emenda mais perto (0..1 da máscara), y = em que rachadura ela aparece (1, 2, 3)
vec2 emenda(vec2 p) {
	p = torto(p); float a = 9.0, b = 9.0; int i = 0, j = 0;
	for (int k = 0; k < 9; k++) { float d = distance(p, SEM[k]); if (d < a) { b = a; j = i; a = d; i = k; } else if (d < b) { b = d; j = k; } }
	int s = i + j + i * j; return vec2(b - a, i == 3 || j == 3 ? 1.0 : float(1 + s % 3));
}
