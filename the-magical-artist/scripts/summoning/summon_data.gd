class_name SummonData
extends Resource
## Ficha de uma página do livro. Para criar outra invocação basta outra ficha.

@export var titulo := ""
@export_multiline var descricao := ""
@export var tipo := "arma"                     ## quem age: onca, arma, defensor, golem, mancha, olho, lanterna, lobo
@export var custo := 25.0                      ## tinta
@export var duracao := 10.0                    ## segundos em cena
@export var descanso := 14.0                   ## segundos até poder chamar de novo
@export var dano := 12.0
@export var escala := 1.0
@export var desenho := 1.6                     ## altura do desenho que voa da página, em metros
@export var ordem := 0                         ## posição no livro
