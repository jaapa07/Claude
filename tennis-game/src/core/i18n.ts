// Language support (Portuguese source, English translation).
//
// The UI is plain HTML built in many places, so instead of threading a t() call through every template the
// translator watches the DOM: every text node that appears or changes under <body> is translated, first as a whole
// (EXACT), then by patterns for text assembled from values (PATTERNS), then phrase by phrase (PHRASES).
// Code that builds strings outside the DOM can call t() directly.

export type Lang = 'pt' | 'en';
let lang: Lang = 'pt';
export const getLang = () => lang;

const EXACT: Record<string, string> = {
  'MODO DE JOGO': 'GAME MODE',
  'Modo Circuito': 'Tour Mode',
  'COMEÇAR': 'START',
  'ABRIR': 'OPEN',
  'Selecionar': 'Select',
  'Voltar': 'Back',
  'Navegar': 'Navigate',
  'Liberado': 'Unlocked',
  'Carreiras salvas': 'Career slots',
  '3 espaços': '3 slots',
  'Precisão': 'Precision',
  'Máquina rápida': 'Speed machine',
  'Potência': 'Power',
  'Ouro': 'Gold',
  'Prata': 'Silver',
  'Bronze': 'Bronze',
  'Ranking': 'Ranking',
  'TÍTULOS': 'TITLES',
  'clique': 'click',
  'Treino': 'Training',
  'Minigames: precisão, máquina rápida e potência': 'Minigames: precision, speed machine and power',
  'Três minigames de 60 segundos: alvos, bolas rápidas e potência.': 'Three 60-second minigames: targets, fast balls and power.',
  'Crie um tenista único e comece no nº 1000 do mundo. Futures, Challengers, GOLD 250/500/1000 e Grand Slams, em simples e duplas.': 'Create a unique player and start at world No. 1000. Futures, Challengers, GOLD 250/500/1000 and Grand Slams, in singles and doubles.',
  'Áudio, gráficos, câmera, controles e idioma.': 'Audio, graphics, camera, controls and language.',
  'Jogo original. Modelos, texturas, sons e músicas de bancos livres, listados com seus autores e licenças.': 'Original game. Models, textures, sounds and music from free libraries, listed with their authors and licenses.',
  // ---- boot / title / errors
  'CARREGANDO': 'LOADING', 'Carregando': 'Loading', 'Carregando…': 'Loading…',
  'TOQUE PARA JOGAR': 'TAP TO PLAY', 'PRESSIONE ENTER': 'PRESS ENTER',
  '© GOLD CIRCUIT TOUR · JOGO ORIGINAL · ASSETS CC0/CC-BY/MIT (ver Créditos)': '© GOLD CIRCUIT TOUR · ORIGINAL GAME · CC0/CC-BY ASSETS (see Credits)',
  'ERRO AO CARREGAR': 'LOADING ERROR', 'TENTAR DE NOVO': 'TRY AGAIN',
  'Verifique a conexão. Se repetir, feche a aba e abra o jogo de novo.': 'Check your connection. If it happens again, close the tab and open the game again.',
  'Falha de rede ao baixar os arquivos do jogo': 'Network error while downloading the game files',
  'Memória de vídeo esgotada': 'Out of video memory', 'Recarregando o jogo…': 'Reloading the game…',
  'Gire o celular': 'Rotate your phone', 'Gire o aparelho': 'Rotate your device',
  // ---- main menu
  'CIRCUITO': 'CIRCUIT', 'ARCADE': 'ARCADE', 'EXIBIÇÃO': 'EXHIBITION', 'TREINO': 'TRAINING', 'OPÇÕES': 'OPTIONS', 'CRÉDITOS': 'CREDITS',
  'Carreira: crie seu tenista e chegue ao nº 1': 'Career: create your player and reach No. 1',
  'Cinco partidas e o chefe final': 'Five matches and the final boss',
  'Regras, arena e adversário livres · 1P ou 2P': 'Free rules, arena and opponent · 1P or 2P',
  'Minigame de precisão com alvos': 'Precision minigame with targets',
  'Áudio, gráficos e controles': 'Audio, graphics and controls',
  'Assets e licenças': 'Assets and licences',
  'Sua carreira': 'Your career',
  'Crie um tenista único e comece no nº 300 do mundo. Challengers, GOLD 250/500/1000 e Grand Slams, em simples e duplas.': 'Create a unique player and start at world No. 300. Challengers, GOLD 250/500/1000 and Grand Slams, in singles and doubles.',
  'Modo Arcade': 'Arcade mode', 'Cinco adversários em sequência, do fácil ao chefe final.': 'Five opponents in a row, from easy to the final boss.',
  'Vitórias no Arcade': 'Arcade wins', 'Chefe "El Muro"': 'Boss "El Muro"', 'DESBLOQUEADO': 'UNLOCKED', 'bloqueado': 'locked',
  'Partida livre': 'Free match', 'Escolha arena, regras, adversário, simples ou duplas.': 'Pick the arena, rules, opponent, singles or doubles.',
  'Arena': 'Arena', 'Regras': 'Rules', 'Modo': 'Mode',
  'Treino de precisão': 'Precision training', '60 segundos acertando os alvos. Combos multiplicam os pontos.': '60 seconds to hit the targets. Combos multiply the points.',
  'Recorde': 'Record', 'Medalha': 'Medal', 'OURO': 'GOLD', 'PRATA': 'SILVER', 'BRONZE': 'BRONZE',
  'Opções': 'Options', 'Câmera': 'Camera', 'Gráficos': 'Graphics', 'Música': 'Music', 'Assistência': 'Assist',
  'TV alta': 'High TV', 'Atrás do jogador': 'Behind the player', 'Baixa': 'Low', 'Média': 'Medium', 'Alta': 'High', 'ligada': 'on', 'desligada': 'off',
  'Créditos': 'Credits', 'Jogo original. Modelos, texturas, sons e músicas de bancos livres (CC0 / CC-BY), listados com seus autores.': 'Original game. Models, textures, sounds and music from free libraries (CC0 / CC-BY), listed with their authors.',
  'DICA': 'TIP', 'Temporada': 'Season', 'Próximo torneio': 'Next tournament', 'Categoria': 'Category', 'Títulos': 'Titles',
  'Segure GOLPE para bater mais forte; um toque rápido dá uma bola mais segura.': 'Hold SHOT to hit harder; a quick tap gives a safer ball.',
  'Aperte o golpe antes da bola chegar: quanto mais cedo, mais preciso.': 'Press shot before the ball arrives: the earlier, the more accurate.',
  'Direcional no momento do contato: ↑ joga fundo, ↓ joga curto, ← → escolhe o lado.': 'Direction at contact: ↑ deep, ↓ short, ← → picks the side.',
  'SLICE + ↓ faz uma deixadinha. LOB passa por cima de quem sobe à rede.': 'SLICE + ↓ plays a drop shot. LOB goes over a player rushing the net.',
  'Saque: um toque lança a bola, outro no topo do medidor bate. O topo dá SAQUE PERFEITO.': 'Serve: one tap tosses the ball, another at the top of the meter hits it. The top gives a PERFECT SERVE.',
  'No saibro a bola quica alto e lenta; na grama, baixa e rápida.': 'On clay the ball bounces high and slow; on grass, low and fast.',
  'Aperte o botão de golpe ANTES da bola chegar: quanto mais cedo, mais forte e preciso.': 'Press the shot button BEFORE the ball arrives: the earlier, the stronger and more accurate.',
  'No saibro a bola quica alto e lento. Na grama, baixo e rápido.': 'On clay the ball bounces high and slow. On grass, low and fast.',
  'Lob contra quem sobe à rede!': 'Lob the player rushing the net!',
  'Slice + para baixo faz uma deixadinha.': 'Slice + down plays a drop shot.',
  'No saque, aperte de novo quando o medidor estiver no topo.': 'When serving, press again when the meter is at the top.',
  'escolher': 'select', 'confirmar': 'confirm', 'voltar': 'back', 'alterar': 'change', 'navegar': 'navigate',
  '◀ VOLTAR': '◀ BACK', 'VOLTAR': 'BACK', '◀ SAIR': '◀ EXIT',
  // ---- player select / setup
  'Escolha seu tenista': 'Choose your player', 'Escolha o adversário': 'Choose your opponent', 'Jogador 2: escolha seu tenista': 'Player 2: choose your player',
  'Escolha seu parceiro de duplas': 'Choose your doubles partner', 'DUPLAS': 'DOUBLES', 'SIMPLES': 'SINGLES', 'Bloqueado': 'Locked',
  'FORÇA': 'POWER', 'VELOCIDADE': 'SPEED', 'SAQUE': 'SERVE', 'VOLEIO': 'VOLLEY', 'TÉCNICA': 'TECHNIQUE',
  'Escolha a arena e as regras': 'Choose the arena and the rules', 'GAMES POR SET': 'GAMES PER SET', 'SETS': 'SETS', 'DIFICULDADE': 'DIFFICULTY',
  'JOGADORES': 'PLAYERS', 'MODALIDADE': 'EVENT', 'JOGAR!': 'PLAY!', 'SET ÚNICO': 'ONE SET', 'MELHOR DE 3': 'BEST OF 3', 'Set único': 'One set', 'Melhor de 3': 'Best of 3',
  '1P vs 2P (local)': '1P vs 2P (local)', 'Quadra dura': 'Hard court', 'Saibro': 'Clay', 'Grama': 'Grass', 'Carpete (indoor)': 'Carpet (indoor)',
  'Fácil': 'Easy', 'Normal': 'Normal', 'Difícil': 'Hard', 'Chefe': 'Boss', 'FÁCIL': 'EASY', 'NORMAL': 'NORMAL', 'DIFÍCIL': 'HARD', 'CHEFE': 'BOSS',
  // players & countries
  'Baseliner agressivo': 'Aggressive baseliner', 'Vamos com tudo!': 'All in!', 'Contra-atacante': 'Counter-puncher', 'Cada bola volta.': 'Every ball comes back.',
  'Sacador-voleador': 'Serve-and-volleyer', 'Saque e rede. Simples.': 'Serve and net. Simple.', 'Dois saques. Dois pontos.': 'Two serves. Two points.',
  'Saibro / top spin': 'Clay / top spin', 'Potente e agressivo': 'Powerful and aggressive', 'Ofensiva equilibrada': 'Balanced attacker', 'O saibro é minha casa.': 'Clay is my home.', 'Sem pontos fracos.': 'No weak spots.', 'Voleador': 'Volleyer',
  'Te espero na rede.': 'See you at the net.', 'Defensiva': 'Defensive', 'Paciência vence.': 'Patience wins.', 'Chefe final': 'Final boss',
  'Ninguém passa.': 'Nobody gets past.', 'Vença o modo Arcade': 'Beat Arcade mode', 'Revelação do circuito': 'Rising star of the circuit',
  'Um dia eu chego no topo.': 'One day I will reach the top.', 'Novo Talento': 'New Talent',
  'BRASIL': 'BRAZIL', 'ESPANHA': 'SPAIN', 'ITÁLIA': 'ITALY', 'FRANÇA': 'FRANCE', 'EUA': 'USA', 'JAPÃO': 'JAPAN', 'MÉXICO': 'MEXICO',
  'ALEMANHA': 'GERMANY', 'CROÁCIA': 'CROATIA', 'NIGÉRIA': 'NIGERIA', 'IRLANDA': 'IRELAND', 'SUÉCIA': 'SWEDEN', 'RÚSSIA': 'RUSSIA', 'ARGENTINA': 'ARGENTINA', 'PORTUGAL': 'PORTUGAL', 'CHILE': 'CHILE',
  // ---- pause / controls / options / results
  'PAUSA': 'PAUSE', 'CONTINUAR': 'CONTINUE', 'CONTROLES': 'CONTROLS', 'DESISTIR': 'QUIT', 'MOVER': 'MOVE', 'GOLPE (top spin)': 'SHOT (top spin)',
  'WASD / Setas · Analógico': 'WASD / Arrows · Stick', 'J ou Espaço · Botão A · segure para bater mais forte': 'J or Space · A button · hold to hit harder',
  'K · Botão B (com ↓ = deixadinha)': 'K · B button (with ↓ = drop shot)', 'L · Botão X/Y': 'L · X/Y button',
  'Golpe para lançar a bola, golpe de novo no topo do medidor': 'Shot to toss the ball, shot again at the top of the meter',
  'DIREÇÃO': 'DIRECTION', 'Direcional no momento do contato (↑ fundo, ↓ curto)': 'Direction at contact (↑ deep, ↓ short)', 'ESC · Start': 'ESC · Start',
  '2P LOCAL': 'LOCAL 2P', 'Teclado numérico (8456 + 1 2 3) ou 2º controle': 'Numpad (8456 + 1 2 3) or a 2nd controller',
  'MÚSICA': 'MUSIC', 'EFEITOS': 'SOUND FX', 'VOZ': 'VOICE', 'PÚBLICO': 'CROWD', 'CÂMERA': 'CAMERA', 'GRÁFICOS': 'GRAPHICS', 'aplica ao sair': 'applied on exit',
  'TAMANHO DO HUD': 'HUD SIZE', 'TREMOR DE TELA': 'SCREEN SHAKE', 'BOTÕES DE TOQUE': 'TOUCH BUTTONS', 'ASSISTÊNCIA': 'ASSIST', 'MARCA DA BOLA': 'BALL MARKER',
  'IDIOMA / LANGUAGE': 'LANGUAGE / IDIOMA',
  'BAIXA': 'LOW', 'MÉDIA': 'MEDIUM', 'ALTA': 'HIGH', 'LIGADO': 'ON', 'DESLIGADO': 'OFF', 'LIGADA': 'ON', 'DESLIGADA': 'OFF',
  'TV (ALTA)': 'TV (HIGH)', 'CLÁSSICA': 'CLASSIC', 'ATRÁS DO JOGADOR': 'BEHIND THE PLAYER', 'AUTOMÁTICO': 'AUTO', 'SEMPRE': 'ALWAYS', 'NUNCA': 'NEVER',
  'GRÁFICOS ': 'GRAPHICS', 'Aplicando a nova qualidade…': 'Applying the new quality…',
  'VITÓRIA!': 'VICTORY!', 'DERROTA': 'DEFEAT', 'REVANCHE': 'REMATCH', 'MENU PRINCIPAL': 'MAIN MENU', 'CAMPEÃO DO CIRCUITO!': 'CIRCUIT CHAMPION!',
  'PRÓXIMA PARTIDA': 'NEXT MATCH', 'Pontos ganhos': 'Points won', 'Aces': 'Aces', 'Duplas faltas': 'Double faults', 'Winners': 'Winners', 'Erros': 'Errors',
  'Smashes': 'Smashes', 'Pontos na rede': 'Net points', 'Saque mais rápido': 'Fastest serve', 'Pontos': 'Points', 'NOVO!': 'NEW!', 'Evolução': 'Progress',
  'NOVO RECORDE!': 'NEW RECORD!', 'FIM DO TREINO': 'TRAINING OVER', 'DE NOVO': 'AGAIN',
  // ---- arcade
  'VENCIDO': 'BEATEN', 'SAIR DO ARCADE': 'QUIT ARCADE',
  // ---- career
  'NOVO TENISTA': 'NEW PLAYER', 'Crie o atleta que vai subir do nº 300 ao topo do ranking': 'Create the player who will climb from No. 300 to the top of the ranking',
  'NOME': 'NAME', 'PAÍS': 'COUNTRY', 'CORPO': 'BODY', 'MASCULINO': 'MALE', 'FEMININO': 'FEMALE', 'CABELO': 'HAIR', 'COR DO CABELO': 'HAIR COLOUR',
  'PELE': 'SKIN', 'CAMISA': 'SHIRT', 'SHORT': 'SHORTS', 'TÊNIS': 'SHOES', 'RAQUETE': 'RACKET', 'COMEÇAR CARREIRA': 'START CAREER',
  'GÊNERO': 'GENDER', 'BIOTIPO': 'BUILD', 'ROSTO': 'FACE', 'PENTEADO': 'HAIRSTYLE', 'BARBA': 'BEARD', 'FAIXA': 'HEADBAND',
  'MAGRO': 'LEAN', 'ATLÉTICO': 'ATHLETIC', 'MUSCULOSO': 'MUSCULAR', 'ROBUSTO': 'STOCKY', 'ALTO': 'TALL',
  'ágil': 'agile', 'equilibrado': 'balanced', 'forte': 'strong', 'potente': 'powerful', 'alcance': 'reach',
  'OVAL': 'OVAL', 'QUADRADO': 'SQUARE', 'REDONDO': 'ROUND', 'CURTO CLÁSSICO': 'CLASSIC SHORT', 'MOICANO': 'MOHAWK',
  'COM BARBA': 'BEARD', 'SEM BARBA': 'CLEAN-SHAVEN', 'SEM FAIXA': 'NONE',
  'ESBELTA': 'SLENDER', 'ATLÉTICA': 'ATHLETIC', 'CURVILÍNEA': 'CURVY', 'COMPACTA': 'COMPACT', 'equilibrada': 'balanced', 'estável': 'steady', 'explosiva': 'explosive',
  'Jogue Futures e amistosos para chegar ao top 700 e entrar nos Challengers. Depois vêm os torneios GOLD e os Grand Slams.': 'Play Futures and friendlies to reach the top 700 and get into Challengers. Then come GOLD tournaments and Grand Slams.',
  'Os minigames de treino sobem seus atributos uma vez por semana cada.': 'Each training minigame raises your attributes once a week.',
  'Minigames: precisão, máquina rápida e potência sobem seus atributos': 'Minigames: precision, fast machine and power raise your attributes',
  'RANKING MUNDIAL': 'WORLD RANKING', 'Veja quem está à sua frente': 'See who is ahead of you', 'FUTURES': 'FUTURES',
  'PRECISÃO': 'PRECISION', 'MÁQUINA RÁPIDA': 'FAST MACHINE', 'POTÊNCIA': 'POWER',
  '✓ FEITO NESTA SEMANA': '✓ DONE THIS WEEK',
  '60 segundos · medalha de bronze, prata ou ouro sobe o atributo (+2, +4, +6)': '60 seconds · a bronze, silver or gold medal raises the attribute (+2, +4, +6)',
  'Acerte os alvos do outro lado. Acertos seguidos multiplicam os pontos.': 'Hit the targets on the other side. Hits in a row multiply the points.',
  'Bolas rápidas e abertas: devolva o máximo que conseguir. Sequências valem mais.': 'Fast, wide balls: return as many as you can. Streaks are worth more.',
  'Bata forte (segure para carregar) e mantenha a bola dentro. Conta a velocidade.': 'Hit hard (hold to charge) and keep it in. Speed is what counts.',
  'Maior sequência': 'Longest streak', 'Bola mais forte': 'Hardest shot', 'já treinou esta semana': 'already trained this week', 'precisa de medalha': 'needs a medal',
  'Hoje é meu dia.': 'Today is my day.',
  'OLHOS': 'EYES', 'CASTANHO': 'BROWN', 'MEL': 'HAZEL', 'VERDE': 'GREEN', 'AZUL': 'BLUE', 'CINZA': 'GREY', 'NEGRO': 'BLACK',
  'ACESSÓRIO': 'HEADWEAR', 'COR ACESSÓRIO': 'HEADWEAR COLOUR', 'NENHUM': 'NONE', 'VISEIRA': 'VISOR', 'BONÉ': 'CAP',
  'VISUAL': 'LOOK', 'REALISTA': 'REALISTIC', 'PERSONALIZADO': 'CUSTOM',
  'RABO DE CAVALO': 'PONYTAIL', 'SOLTO': 'LOOSE', 'TRANÇA': 'BRAID', 'COQUE ALTO': 'HIGH BUN', 'COQUE DUPLO': 'DOUBLE BUNS', 'SUPER PRESO': 'SLICKED BACK',
  'CURTO': 'SHORT', 'RASPADO': 'BUZZED', 'LONGO': 'LONG', 'CARECA': 'BALD', 'COQUE': 'BUNS',
  'AMISTOSO': 'FRIENDLY', 'Jogo único contra um rival do seu nível: dinheiro e experiência': 'A single match against a rival of your level: money and experience',
  'Minigame de precisão: ganha pontos de evolução': 'Precision minigame: earns progress points', 'EVOLUÇÃO': 'PROGRESS', 'Distribua pontos nos atributos': 'Spend points on your attributes',
  'PARCEIRO DE DUPLAS': 'DOUBLES PARTNER', 'Nenhum escolhido (sorteado no torneio)': 'None chosen (drawn at the tournament)', 'PULAR SEMANA': 'SKIP WEEK', 'SALVAR E SAIR': 'SAVE AND QUIT',
  'Quem joga ao seu lado nos torneios de duplas': 'Who plays alongside you in doubles tournaments',
  'VENCEU': 'WON', 'PERDEU': 'LOST', 'PRÓXIMO JOGO': 'NEXT MATCH', 'Você:': 'You:', 'JOGAR': 'PLAY', 'DESISTIR DO TORNEIO': 'WITHDRAW FROM THE TOURNAMENT',
  'BEM-VINDO AO CIRCUITO': 'WELCOME TO THE CIRCUIT', 'Vença Challengers para entrar nos torneios GOLD e nos Grand Slams.': 'Win Challengers to get into GOLD tournaments and Grand Slams.',
  'Treine e ganhe partidas para evoluir seus atributos.': 'Train and win matches to improve your attributes.', 'VAMOS': "LET'S GO",
  'PRÓXIMA RODADA': 'NEXT ROUND', 'CAMPEÃO': 'CHAMPION', 'CAMPEÃO!': 'CHAMPION!', 'ELIMINADO': 'KNOCKED OUT', 'FIM DO TORNEIO': 'TOURNAMENT OVER',
  'VITÓRIA NO AMISTOSO': 'FRIENDLY WON', 'DERROTA NO AMISTOSO': 'FRIENDLY LOST', 'VOLTAR AO CIRCUITO': 'BACK TO THE CIRCUIT', 'TORNEIO BLOQUEADO': 'TOURNAMENT LOCKED',
  '1ª RODADA': '1ST ROUND', '2ª RODADA': '2ND ROUND', 'OITAVAS': 'ROUND OF 16', 'QUARTAS': 'QUARTERFINAL', 'SEMIFINAL': 'SEMIFINAL', 'FINAL': 'FINAL',
  'GOLPE': 'SHOT', 'HORÁRIO': 'TIME OF DAY', 'DIA': 'DAY', 'ENTARDECER': 'SUNSET', 'NOITE': 'NIGHT', 'ARENA COBERTA': 'INDOOR ARENA',
  'NOVA CARREIRA': 'NEW CAREER', 'Apaga esta carreira e cria outro tenista': 'Deletes this career and creates another player', 'NOVA CARREIRA?': 'NEW CAREER?',
  'Isso não pode ser desfeito.': 'This cannot be undone.', 'SIM, APAGAR': 'YES, DELETE', 'CANCELAR': 'CANCEL',
  'Escolha uma carreira': 'Choose a career', 'Crie um tenista': 'Create a player', 'APAGAR CARREIRA': 'DELETE CAREER', 'APAGAR CARREIRA?': 'DELETE CAREER?',
  'Circuito': 'Circuit', 'aberto': 'open', 'duplas': 'doubles', 'simples': 'singles',
  // ---- match HUD / calls
  'REPLAY': 'REPLAY', 'TOQUE PARA PULAR ▶▶': 'TAP TO SKIP ▶▶', 'ENTER PARA PULAR ▶▶': 'ENTER TO SKIP ▶▶', 'TROCA DE LADO': 'CHANGE OF ENDS',
  'PERFEITO!': 'PERFECT!', 'ATRASADO · aperte antes': 'LATE · press earlier', 'FORA DE POSIÇÃO': 'OUT OF POSITION', 'SAQUE PERFEITO!': 'PERFECT SERVE!',
  'SAQUE FRACO': 'WEAK SERVE', 'PERFEITO · POTENTE!': 'PERFECT · POWERFUL!', 'POTENTE!': 'POWERFUL!', 'MERGULHO!': 'DIVE!', 'TOQUE': 'TAP', 'FORTE': 'STRONG', 'MÁXIMO': 'MAX',
  'DUPLA FALTA': 'DOUBLE FAULT', 'FALTA': 'FAULT', 'REDE': 'NET', 'FORA': 'OUT', 'NA MOSCA!': 'BULLSEYE!', 'IGUAIS': 'DEUCE', 'VANTAGEM SACADOR': 'ADVANTAGE SERVER',
  'VANTAGEM RECEBEDOR': 'ADVANTAGE RECEIVER', '2º SAQUE': '2ND SERVE', 'BOA!': 'NICE!', 'TEMPO': 'TIME',
  'Pausa': 'Pause', 'toque para fechar': 'tap to close', 'Jogando com': 'Playing as', 'com': 'with',
};

// text assembled from values: [pattern, replacement]
const PATTERNS: [RegExp, string][] = [
  [/^(.+) · temporada (\d+)$/, '$1 · season $2'],
  [/^Nº (\d+) DO RANKING$/, 'WORLD No. $1'],
  [/^(\d+) pts$/, '$1 pts'],
  [/^(\d+) título\(s\) · Temporada (\d+)$/, '$1 title(s) · Season $2'],
  [/^A carreira de (.+) \(nº (\d+), (\d+) título\(s\)\) será apagada\.$/, "$1's career (No. $2, $3 title(s)) will be deleted."],
  [/^Partida (\d+) de (\d+)$/, 'Match $1 of $2'],
  [/^Jogando com (.+)$/, 'Playing as $1'],
  [/^CIRCUITO · TEMPORADA (\d+)$/, 'CIRCUIT · SEASON $1'],
  [/^Nº$/, 'No.'], [/^Nº (\d+)$/, 'No. $1'],
  [/^do ranking · melhor (\d+)$/, 'in the ranking · best $1'],
  [/^do ranking$/, 'in the ranking'],
  [/^(.+) pts · (.+) · (\d+) título\(s\)$/, '$1 pts · $2 · $3 title(s)'],
  [/^(\d+) ponto\(s\) de evolução para gastar$/, '$1 progress point(s) to spend'],
  [/^(\d+) ponto\(s\) disponível\(is\) · → para gastar$/, '$1 point(s) available · → to spend'],
  [/^(.+) · (duplas|simples) · campeão leva (.+) pts e (.+?)( · precisa estar no top (\d+))?$/, '$1 · $2 · champion gets $3 pts and $4$5'],
  [/^(JOGAR|TORNEIO BLOQUEADO) — (.+)$/, '$1 — $2'],
  [/^(.+) · (DUPLAS|SIMPLES|duplas|simples) · (ranking até (\d+)|aberto)$/, '$1 · $2 · $3'],
  [/^ranking até (\d+)$/, 'ranking up to $1'],
  [/^ · precisa estar no top (\d+)$/, ' · must be in the top $1'],
  [/^(.+) começa como nº (\d+) do mundo\.$/, '$1 starts as world No. $2.'],
  [/^\+(\d+) pontos · \+\$ (.+)$/, '+$1 points · +$ $2'],
  [/^Ranking: nº (\d+) → nº (\d+)$/, 'Ranking: No. $1 → No. $2'],
  [/^CAMPEÃO DO (.+)!$/, '$1 CHAMPION!'],
  [/^(.+): título!$/, '$1: title!'],
  [/^(.+) VENCE!$/, '$1 WINS!'],
  [/^TREINO DE PRECISÃO · (\d+) PTS · (\d+)s(.*)$/, 'PRECISION TRAINING · $1 PTS · $2s$3'],
  [/^MÁQUINA RÁPIDA · (\d+) PTS · (\d+)s(.*)$/, 'FAST MACHINE · $1 PTS · $2s$3'],
  [/^POTÊNCIA · (\d+) PTS · (\d+)s(.*)$/, 'POWER · $1 PTS · $2s'],
  [/^SEQUÊNCIA x(\d+)$/, 'STREAK x$1'],
  [/^(\d+) KM\/H$/, '$1 KM/H'],
  [/^(\d+) km\/h não conta$/, "$1 km/h doesn't count"],
  [/^(\d+) km\/h$/, '$1 km/h'],
  [/^(.+) começa lá embaixo: nº (\d+) do mundo\.$/, '$1 starts at the bottom: world No. $2.'],
  [/^Você é o nº (\d+) · faltam (.+) pts para subir uma posição$/, "You are No. $1 · $2 pts to move up one place"],
  [/^(Baseliner|Contra-atacante|Sacador|Voleador|Todo-terreno|Batedor) · nº (\d+)$/, '$1 · No. $2'],
  [/^(DUPLAS · )?(SET ÚNICO|MELHOR DE 3) · (\d+) (GAMES?)$/, '$1$2 · $3 $4'],
  [/^(.+) · (1ª RODADA|2ª RODADA|OITAVAS|QUARTAS|SEMIFINAL|FINAL)$/, '$1 · $2'],
  [/^(.+) · (Set único|Melhor de 3) · (\d+) (games?)$/, '$1 · $2 · $3 $4'],
  [/^(Set único|Melhor de 3) · (\d+) (games?)$/, '$1 · $2 $3'],
  [/^(1P vs COM|1P vs 2P)( · duplas)?$/, '$1$2'],
  [/^(\d+) pts$/, '$1 pts'],
  [/^falha ao carregar (.+)$/, 'failed to load $1'],
];
// a pattern's own Portuguese fragments that still need words translated afterwards
const WORDS: [RegExp, string][] = [
  [/(?<![\p{L}])DUPLAS(?![\p{L}])/gu, 'DOUBLES'], [/(?<![\p{L}])SIMPLES(?![\p{L}])/gu, 'SINGLES'],
  [/(?<![\p{L}])duplas(?![\p{L}])/gu, 'doubles'], [/(?<![\p{L}])simples(?![\p{L}])/gu, 'singles'],
  [/(?<![\p{L}])SET ÚNICO(?![\p{L}])/gu, 'ONE SET'], [/(?<![\p{L}])MELHOR DE 3(?![\p{L}])/gu, 'BEST OF 3'],
  [/(?<![\p{L}])Set único(?![\p{L}])/gu, 'One set'], [/(?<![\p{L}])Melhor de 3(?![\p{L}])/gu, 'Best of 3'],
  [/(?<![\p{L}])1ª RODADA(?![\p{L}])/gu, '1ST ROUND'], [/(?<![\p{L}])2ª RODADA(?![\p{L}])/gu, '2ND ROUND'],
  [/(?<![\p{L}])OITAVAS(?![\p{L}])/gu, 'ROUND OF 16'], [/(?<![\p{L}])QUARTAS(?![\p{L}])/gu, 'QUARTERFINAL'],
  [/(?<![\p{L}])ranking até(?![\p{L}])/gu, 'ranking up to'], [/(?<![\p{L}])aberto(?![\p{L}])/gu, 'open'],
  [/ · precisa estar no top /g, ' · must be in the top '],
  [/(?<![\p{L}])COMBO x/gu, 'COMBO x'],
  [/(?<![\p{L}])Quadra dura(?![\p{L}])/gu, 'Hard court'], [/(?<![\p{L}])Saibro(?![\p{L}])/gu, 'Clay'], [/(?<![\p{L}])Grama(?![\p{L}])/gu, 'Grass'],
  [/(?<![\p{L}])QUADRA DURA(?![\p{L}])/gu, 'HARD COURT'], [/(?<![\p{L}])SAIBRO(?![\p{L}])/gu, 'CLAY'], [/(?<![\p{L}])GRAMA(?![\p{L}])/gu, 'GRASS'],
  [/(?<![\p{L}])CARPETE(?![\p{L}])/gu, 'CARPET'], [/(?<![\p{L}])Duplas(?![\p{L}])/gu, 'Doubles'],
  [/(?<![\p{L}])Cidade Néon(?![\p{L}])/gu, 'Neon City'], [/(?<![\p{L}])do Porto(?![\p{L}])/gu, 'of Porto'],
  [/(?<![\p{L}])Finals do Circuito de Ouro(?![\p{L}])/gu, 'Gold Circuit Finals'], [/(?<![\p{L}])Masters do Vale(?![\p{L}])/gu, 'Valley Masters'],
  [/(?<![\p{L}])título!(?![\p{L}])/gu, 'title!'],
  [/^TEMPO(?= \d)/u, 'TIME'], [/^JOGAR (?=\S)/u, 'PLAY '], [/\(Duplas\)/g, '(Doubles)'],
  [/(?<![\p{L}])SEMIFINAL(?![\p{L}])/gu, 'SEMIFINAL'],
  [/^JOGAR(?= — )/u, 'PLAY'], [/^TORNEIO BLOQUEADO(?= — )/u, 'TOURNAMENT LOCKED'],
];

const exactEn = new Map(Object.entries(EXACT));

/** Translate one string (Portuguese source) into the current language. */
export function t(s: string): string {
  if (lang === 'pt' || !s) return s;
  const lead = s.match(/^\s*/)![0], trail = s.match(/\s*$/)![0];
  const core = s.trim();
  if (!core) return s;
  const hit = exactEn.get(core);
  if (hit !== undefined) return lead + hit + trail;
  const q = /^([“"«])(.+)([”"»])$/.exec(core); // quoted catchphrases
  if (q) { const inner = exactEn.get(q[2]); if (inner !== undefined) return lead + q[1] + inner + q[3] + trail; }
  for (const [re, rep] of PATTERNS) {
    if (re.test(core)) {
      let out = core.replace(re, rep);
      for (const [w, r] of WORDS) out = out.replace(w, r);
      return lead + out + trail;
    }
  }
  let out = core;
  for (const [w, r] of WORDS) out = out.replace(w, r);
  return out === core ? s : lead + out + trail;
}

// ------------------------------------------------------------------ DOM translation
const mine = new WeakMap<Text, string>();
function translateNode(n: Node) {
  if (n.nodeType === Node.TEXT_NODE) {
    const tn = n as Text;
    if (mine.get(tn) === tn.data) return; // already translated by us
    const p = tn.parentElement;
    if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE' || p.closest('[data-no-i18n]'))) return;
    const out = t(tn.data);
    if (out !== tn.data) tn.data = out;
    mine.set(tn, tn.data);
    return;
  }
  if (n.nodeType === Node.ELEMENT_NODE) {
    const el = n as HTMLElement;
    if (el.closest('[data-no-i18n]')) return;
    for (const a of ['title', 'aria-label', 'placeholder'] as const) { const v = el.getAttribute(a); if (v) { const o = t(v); if (o !== v) el.setAttribute(a, o); } }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let x = walker.nextNode(); x; x = walker.nextNode()) translateNode(x);
  }
}

/** Set the language for this page load (Portuguese needs no work; English translates everything shown). */
export function initLang(l: Lang) {
  lang = l;
  document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  if (l !== 'en') return;
  document.title = 'Grand Slam Arcade — Gold Circuit';
  translateNode(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') translateNode(m.target);
      else m.addedNodes.forEach(translateNode);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
