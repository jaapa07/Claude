shader_type canvas_item;
render_mode unshaded;
// A vaga do companheiro em cena (scripts/ui/hero_panel.gd), toda num quadrado só: fundo de tinta, papel, o desenho da página e o anel do tempo.
// Na cor vem o resto. COLOR.r: quanto tempo resta; COLOR.g: quanto já apareceu.
varying vec2 p;
varying flat vec3 v;
void vertex() { p = VERTEX - 27.0; v = COLOR.rga; }
vec4 sobre(vec4 a, vec3 c, float k) { float t = k + a.a * (1.0 - k); return vec4(t > 0.0 ? (c * k + a.rgb * a.a * (1.0 - k)) / t : c, t); }
void fragment() {
	vec4 f = texture(TEXTURE, UV); float d = length(p); float s = max(fwidth(p.x), 0.001);
	vec4 c = vec4(0.051, 0.059, 0.133, (0.42 + 0.4 * v.g) * clamp((25.0 - d) / s + 0.5, 0.0, 1.0));
	c = sobre(c, vec3(0.973, 0.929, 0.827), 0.15 * clamp((1.0 - abs(d - 24.0)) / s + 0.5, 0.0, 1.0));
	c = sobre(c, vec3(0.937, 0.886, 0.769), clamp((21.0 - d) / s + 0.5, 0.0, 1.0));
	c = sobre(c, f.rgb, f.a * step(abs(p.x), 20.0) * step(abs(p.y), 17.0));
	float g = atan(p.x, -p.y); g = g < 0.0 ? g + 6.2831853 : g;
	c = sobre(c, vec3(0.361, 0.769, 1.0), clamp((2.5 - abs(d - 24.0)) / s + 0.5, 0.0, 1.0) * clamp((v.r * 6.2831853 - g) * d / s + 0.5, 0.0, 1.0));
	c.a *= v.z; COLOR = c;
}
