// O mar de tinta por baixo das dunas (capítulos 11 e 13): a cor da água depende só de onde se olha, para o fundo e as peças se fundirem na mesma névoa.
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
uniform float topo = 0.0;                      // altura da areia que faz o teto
uniform float fundo = 19.0;
uniform vec2 bocas = vec2(-27.0, 27.0);
uniform vec3 ele = vec3(0.0);                  // a tinta brilha em volta dele
const vec3 RASA = vec3(0.045, 0.360, 0.640);
const vec3 MEIA = vec3(0.011, 0.088, 0.345);
const vec3 FUNDA = vec3(0.005, 0.018, 0.098);

vec3 agua(vec3 cam, vec3 wp) {
	vec3 d = wp - cam; vec2 p = cam.xy + d.xy * (cam.z / max(-d.z, 0.5)); float f = clamp((topo - p.y) / fundo, 0.0, 1.0);
	vec3 c = mix(mix(RASA, MEIA, smoothstep(-0.10, 0.42, f)), FUNDA, smoothstep(0.38, 1.02, f));
	vec2 b = (vec2(p.x) - bocas) / 7.0; c += vec3(0.05, 0.30, 0.42) * (exp(-b.x * b.x) + exp(-b.y * b.y)) * (1.0 - f) * (1.0 - f);
	vec2 e = (p - ele.xy) * 0.22; return c + vec3(0.010, 0.070, 0.190) * exp(-dot(e, e));
}
float nevoa_mar(vec3 cam, vec3 wp) { return 1.0 - exp(-max(distance(cam, wp) - 10.0, 0.0) * 0.062); }
