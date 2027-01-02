shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
// O gelo que reflete (scripts/world/mirror.gd): do outro lado há uma cópia de quem está na sala; aqui só a cor do gelo, os riscos de luz e a geada.
uniform float e_chao = 0.0;
uniform float embaca : hint_range(0.0, 1.0) = 0.0;
uniform float racha : hint_range(0.0, 1.0) = 0.0;
uniform vec2 onde = vec2(0.0);                     // onde a rachadura nasce, no mundo (x, y)
uniform vec4 pano : source_color = vec4(0.62, 0.80, 0.98, 1.0);
uniform vec4 luz : source_color = vec4(0.96, 0.99, 1.0, 1.0);
varying vec3 w;
varying vec2 tam;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float r(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }

void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; tam = UV2; }

void fragment() {
	float a; vec3 c = pano.rgb;
	if (e_chao > 0.5) {
		vec2 p = w.xz; float n = r(p * vec2(0.5, 1.1)) * 0.6 + r(p * vec2(2.3, 4.6)) * 0.4;
		float veio = smoothstep(0.045, 0.0, abs(r(p * vec2(0.9, 1.5) + 7.0) - 0.5)) * 0.35 + smoothstep(0.03, 0.0, abs(r(p * 2.1 + 3.0) - 0.5)) * 0.16;
		float risco = smoothstep(0.90, 1.0, r(vec2(p.x * 1.3 + p.y * 0.7, p.y * 0.12))) * 0.22;
		float borda = smoothstep(0.9, 0.0, w.z + 3.7) + smoothstep(1.3, 2.5, w.z) * 0.8;
		a = 0.27 + 0.13 * n + veio * 0.8 + risco + borda * 0.30; c = mix(pano.rgb * 0.92, luz.rgb, clamp(veio * 1.4 + risco * 2.0 + borda * 0.5 + n * 0.25, 0.0, 1.0));
	} else {
		vec2 m = UV * tam; float b = min(min(m.x, tam.x - m.x), min(m.y, tam.y - m.y)); float n = r(w.xy * 2.6) * 0.6 + r(w.xy * 7.0) * 0.4;
		float geada = smoothstep(0.50, 0.02, b + (n - 0.5) * 0.42); float faixa = smoothstep(0.46, 0.5, fract((w.x + w.y * 0.55) * 0.21)) * smoothstep(0.66, 0.6, fract((w.x + w.y * 0.55) * 0.21));
		a = 0.22 + faixa * 0.13 + geada * 0.62; c = mix(pano.rgb, luz.rgb, clamp(geada + faixa * 0.5, 0.0, 1.0));
		float nev = clamp(embaca * 1.5 - (1.0 - n) * 0.5, 0.0, 1.0); a = mix(a, 0.965, nev); c = mix(c, mix(pano.rgb * vec3(0.72, 0.80, 0.92), luz.rgb, 0.10 + 0.45 * n), nev);
	}
	if (racha > 0.0) {
		vec2 q = (e_chao > 0.5 ? w.xz : w.xy) - onde; float l = length(q); float g = atan(q.y, q.x); float fio = 1.0;
		for (int i = 0; i < 7; i++) { float k = float(i) * 0.9 + 0.35 * h(vec2(float(i), 3.0)); float d = abs(sin((g - k) * 0.5 + 0.10 * sin(l * 5.0 + k * 9.0))) * l; fio = min(fio, d / (0.018 + 0.012 * l)); }
		float anel = abs(fract(l * 1.1 + 0.2 * sin(g * 5.0)) - 0.5) / 0.03; float ate = step(l, racha * 5.0); float f = (1.0 - smoothstep(0.5, 1.2, min(fio, anel * 1.6))) * ate; a = max(a, f * 0.95); c = mix(c, luz.rgb, f);
	}
	ALBEDO = c; ALPHA = clamp(a, 0.0, 1.0);
}
