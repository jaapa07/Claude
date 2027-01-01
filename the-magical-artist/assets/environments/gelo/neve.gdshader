shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// O chão do reino do gelo (mundo 3): neve macia com ondulação de vento e, onde COLOR.b passa de 0.5, gelo liso com rachaduras. Paredão é sempre gelo.
// Lê a mesma textura da areia (nada novo na memória): R = ondinhas, G = grão, B = ondulação larga. COLOR.r = oclusão.
#include "res://assets/environments/gelo/neve_corpo.gdshaderinc"
