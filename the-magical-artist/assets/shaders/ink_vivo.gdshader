shader_type spatial;
render_mode unshaded, cull_back;
// Tinta viva: armas, invocações e monstros. Corpo quase preto, planos de azul, borda elétrica e veios acesos.
// COLOR.r = AO, COLOR.g = espessura do contorno, COLOR.b = quanto a peça é solta (chama, cauda, tentáculo)
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_black;  // rgb = cor pintada, a = brilho
uniform vec4 fundo : source_color = vec4(0.020, 0.026, 0.115, 1.0);
uniform vec4 plano : source_color = vec4(0.050, 0.085, 0.42, 1.0);
uniform vec4 borda : source_color = vec4(0.13, 0.33, 1.0, 1.0);
uniform vec4 veio : source_color = vec4(0.42, 0.88, 1.0, 1.0);
uniform float usa_tex : hint_range(0.0, 1.0) = 1.0;
uniform float energia = 1.0;                 // brilho dos veios (cai quando a invocação está acabando)
uniform float solto = 0.0;                   // amplitude do balanço das partes soltas, em metros
uniform float solto_vel = 2.6;
uniform vec3 curva = vec3(0.0);              // inclina o corpo conforme a altura (monstros sem esqueleto)
uniform float altura = 1.0;
uniform float chato : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float desenho : hint_range(0.0, 1.0) = 0.0;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform float da_noite : hint_range(0.0, 1.0) = 0.0;   // 1 = no escuro é só um vulto com a beirada acesa (monstros do capítulo 2)
uniform vec3 pivo = vec3(0.0);
uniform vec3 luz = vec3(-0.45, 0.72, 0.53);
uniform vec4 portal = vec4(0.0);             // plano do portal (normal, distância): o que ainda está atrás dele não aparece

varying vec3 v_wp;
varying vec3 v_n;
varying float v_ao;

void vertex() {
	vec3 v = VERTEX; float h = max(v.y, 0.0) / altura;
	v.xz += curva.xz * h * h; v.y -= curva.y * h;
	if (solto > 0.0) {
		vec3 q = v * 2.3; float s = COLOR.b * solto;
		v += s * vec3(sin(TIME * solto_vel + q.y * 2.0 + q.z), 0.6 * sin(TIME * solto_vel * 0.8 + q.x * 2.2 + 1.3), cos(TIME * solto_vel * 0.9 + q.y * 1.7 + q.x));
	}
	vec3 w = (MODEL_MATRIX * vec4(v, 1.0)).xyz; vec3 f = INV_VIEW_MATRIX[2].xyz;
	w -= f * dot(w - pivo, f) * chato * 0.985;
	v_wp = w; v_ao = COLOR.r; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	float sai = 1.0;
	if (dot(portal.xyz, portal.xyz) > 0.5) { sai = dot(v_wp, portal.xyz) - portal.w; if (sai < 0.0) discard; }
	vec4 t = texture(tex, UV); t.a = max(t.a - 0.094, 0.0) * 1.104;     // o alfa guarda o brilho de 24 a 255
	float corte = 1.0;
	if (some > 0.001) {
		float n = texture(ink_tex, v_wp.xy * 0.35).r * 0.6 + texture(ink_tex, v_wp.xy * 0.9).a * 0.4;
		corte = n - some * 1.08 + 0.04;
		if (corte < 0.0) discard;
	}
	vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp); vec3 nn = normalize(v_n);
	float fr = 1.0 - max(dot(nn, vis), 0.0);
	float l = dot(nn, normalize(luz)) * 0.5 + 0.5 - (1.0 - v_ao) * 0.35;
	vec3 cor = t.rgb * mix(0.62, 1.0, smoothstep(0.10, 0.42, lum(t.rgb)));                    // o corpo fica quase preto, como no desenho
	vec3 base = mix(fundo.rgb, cor, usa_tex);
	base = mix(base, base * 0.55, smoothstep(0.52, 0.46, l));                              // sombra em degrau
	base += plano.rgb * smoothstep(0.72, 0.76, l) * mix(1.0, 0.16, usa_tex);               // plano que pega a luz
	float r = smoothstep(0.60, 0.74, fr + (texture(ink_tex, v_wp.xy * 0.7 + v_wp.z).r - 0.5) * 0.18);
	vec3 c = mix(base, borda.rgb, r * 0.85);
	float corre = 0.72 + 0.55 * texture(ink_tex, v_wp.xy * 0.22 + vec2(TIME * 0.05, -TIME * 0.09)).r;
	c += veio.rgb * t.a * energia * corre * usa_tex;
	if (da_noite * noite > 0.01) c = mix(c, vec3(0.004, 0.004, 0.020) + borda.rgb * r * 0.16 + veio.rgb * smoothstep(0.75, 1.0, t.a) * 0.9, da_noite * noite * (1.0 - smoothstep(0.15, 0.55, luz_da_noite(v_wp))));
	c = mix(c, veio.rgb * 1.3, (1.0 - smoothstep(0.0, 0.10, corte)) * step(0.001, some));   // borda acesa ao se desfazer
	c = mix(vec3(0.88, 0.98, 1.0), c, smoothstep(0.02, 0.22, sai + (texture(ink_tex, v_wp.xy * 1.3).r - 0.5) * 0.10));      // sai da luz ainda em brasa
	if (desenho > 0.0) { vec3 p = mix(PAPEL, TINTA, clamp(smoothstep(0.35, 0.05, lum(t.rgb)) + r, 0.0, 1.0)); c = mix(c, p, desenho); }
	ALBEDO = mix(c, vec3(1.0), flash);
}
