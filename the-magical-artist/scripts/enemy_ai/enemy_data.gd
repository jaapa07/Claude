class_name EnemyData
extends Resource
## Ficha de um monstro. Mudar um número aqui não pede mexer em código.

@export var nome := ""
@export var vida := 30.0
@export var dano := 8.0
@export var velocidade := 2.4
@export var raio := 0.45
@export var alto := 0.9
@export var escala := 1.0
@export var tinta := 8.0                       ## tinta que devolve ao ser vencido
@export var brilho := 6.0
@export var imagens := 0                       ## vitórias para completar a página dele no livro (0 = chefe: vem de uma vez)
@export var pagina := ""                       ## página que o Sakray ganha com a imagem dele
