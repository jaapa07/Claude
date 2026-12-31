shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, depth_test_disabled, shadows_disabled;
// Figuras soltas sempre na frente de tudo (gotas de mancha, riscos do golpe), muitas numa chamada só. COLOR já vem em luz linear.
uniform sampler2D figura : source_color, filter_linear;
varying flat vec4 v_c;
void vertex() { v_c = COLOR; }
void fragment() { vec4 t = texture(figura, UV); ALBEDO = t.rgb * v_c.rgb; ALPHA = t.a * v_c.a; }
