shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never;
// A luz que entra pela boca aberta na areia.
uniform vec3 cor : source_color = vec3(0.45, 0.85, 1.0);
uniform float forca = 0.5;
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;
void fragment() { float x = abs(UV.x - 0.5) * 2.0, f = texture(ink_tex, vec2(UV.x * 0.16 + TIME * 0.008, 0.37)).r; ALBEDO = cor; ALPHA = (1.0 - smoothstep(0.25, 1.0, x)) * pow(1.0 - UV.y, 1.5) * (0.55 + 0.9 * f) * forca; }
