// Clarão branco quando a criatura leva um golpe.
shader_type canvas_item;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec3 tint = vec3(1.0);
void fragment() {
	COLOR.rgb = mix(COLOR.rgb, tint, flash);
}
