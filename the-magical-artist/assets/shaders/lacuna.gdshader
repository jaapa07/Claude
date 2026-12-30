shader_type spatial;
render_mode specular_disabled, ambient_light_disabled, blend_mix, depth_draw_always;
// Peça do cenário que ainda está sendo pintada (scripts/world/paint_gap.gd): esboço a lápis, tinta fresca e, por fim, cor.
#define LACUNA
#include "res://assets/shaders/mundo_corpo.gdshaderinc"
