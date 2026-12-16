# Formas de Despertar

600 sprites RGBA de 176 × 176 px em formas/HD_FF.png. H corresponde a Aqua, Faísca e Vento (0 a 2). D vai de 0 a 7 na ordem sul, sudoeste, oeste, noroeste, norte, nordeste, leste e sudeste. FF vai de 00 a 24. Parado e caminhada usam 00 a 04. Os três golpes usam 05 a 09, 10 a 14 e 15 a 19. A esquiva usa 20 a 24.

O atlas de execução echo/formas.webp contém 24 colunas por 25 linhas, com células de 160 px. Coluna = H × 8 + D. Linha = FF. Para recriar, junte os dois pacotes. Os modelos Blender estão em models/ no pacote de fontes. Com Blender 4.3, Bash e Node com @napi-rs/canvas, rode na raiz do projeto.

```bash
mkdir -p formas
H=0 blender -b models/01-Aqua.blend -P despertar.py
H=1 blender -b models/02-Faisca.blend -P despertar.py
H=2 blender -b models/03-Vento.blend -P despertar.py
node formas.cjs
python3 build_echo.py
```

O script modifica materiais, cria asas e diademas e renderiza as poses sem sobrescrever os modelos originais. O build exige Pillow. Para editar só a lógica não é necessário renderizar de novo.
