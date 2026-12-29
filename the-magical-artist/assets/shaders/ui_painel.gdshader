shader_type canvas_item;
// Painel da história: a pintura nasce de pinceladas sobre o papel e se move devagar.
uniform sampler2D ordem : filter_linear;
uniform float pinta = 1.0;                 // 0 = papel, 1 = pintura inteira
uniform float some = 0.0;                  // 1 = apagado outra vez
uniform vec4 janela = vec4(0.0, 0.0, 1.0, 1.0);   // recorte da pintura: x, y, largura, altura
uniform vec4 tom : source_color = vec4(1.0);
uniform float sepia = 0.0;
uniform vec4 papel : source_color = vec4(0.93, 0.87, 0.745, 1.0);
void fragment() {
	vec3 c = texture(TEXTURE, janela.xy + UV * janela.zw).rgb; float o = texture(ordem, UV * vec2(1.0, 0.92) + vec2(0.0, 0.04)).r; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(c, vec3(l) * vec3(1.06, 0.95, 0.78), sepia) * tom.rgb;
	float k = smoothstep(o - 0.05, o + 0.05, pinta * 1.12 - 0.06); float m = smoothstep(o - 0.10, o + 0.10, some * 1.22 - 0.11); vec3 lapis = mix(papel.rgb, vec3(0.32, 0.30, 0.34), smoothstep(0.42, 0.10, l) * 0.55);
	vec2 v = UV * (1.0 - UV); c *= 0.62 + 0.38 * smoothstep(0.0, 0.20, v.x * v.y * 4.0);
	COLOR = vec4(mix(papel.rgb, mix(c, lapis, m), k), 1.0);
}
