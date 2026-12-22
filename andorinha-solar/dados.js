'use strict';
/* Andorinha Solar: missões, personagens, melhorias e músicas.
 Cada letra de "map" é um trecho de 75 unidades de voo:
 a arco  p pilares  v formação em V  s serpente  m minas  d brocas  t torres  g sementes de luz  x cruzado
 w comporta móvel  o rochas  e erupções  c cargueiro  b sino escondido  h aliado perseguido  . respiro
 next: missões abertas ao concluir. secret: missão aberta com a medalha de segredo. */
const MISSIONS=[
{id:'recife',name:'Recife Aurora',kind:'rail',veh:'ave',at:[7,52],map:'.gvasgbtvpmahgsadcxbtgpvaswmgdhvatbxgcsvag',goal:80,speed:42,
 sky:['#1b8fa6','#ffcf9a'],fog:['#ffc79a',90,290],sun:'#fff3c4',light:'#ffe2b8',gnd:['#0f7f8c','#3fd0c0'],amp:1.1,wave:1,rock:['#ff6f59','#f2a65a','#c8446b'],decor:'coral',air:'mist',song:0,boss:'crab',next:['canion'],secret:['feira'],
 brief:'O primeiro sol foi roubado daqui. Atravesse os arcos de coral e reabra o caminho.',
 say:[['breu','Andorinha no ar! Siga as sementes de luz e passe por dentro dos arcos.'],['zeca','Tem sinos de vento escondidos nas beiradas. Acerte os três que eu acho um atalho!'],['cobre','Um passarinho? Meus piões vão depenar você.']]},
{id:'canion',name:'Cânion de Vidro',kind:'rail',veh:'ave',at:[25,70],map:'.vgpdsatbpxmghvadwpstgxbampcvgdahsptwxgbvdpg',goal:80,speed:44,
 sky:['#5b2a6e','#ff8f70'],fog:['#e8806f',90,290],sun:'#ffe08a',light:'#ffd0b0',gnd:['#4a2a55','#c98a86'],amp:3.6,wave:0,wall:24,rock:['#7de0e6','#b7f0e2','#f7a8c4'],decor:'crystal',air:'mist',song:1,boss:'drill',next:['abismo'],secret:['dunas'],
 brief:'Paredes de cristal e brocas famintas. Voar rente aqui rende muito pulso.',
 say:[['tico','Passagem estreita. Voe rente que o pulso carrega!'],['lume','As comportas sobem e descem no mesmo ritmo. Conte antes de passar.'],['cobre','Meu cânion, minhas brocas. Seu fim.']]},
{id:'feira',name:'Mercado das Nuvens',kind:'arena',veh:'ave',at:[25,28],goal:26,speed:36,
 sky:['#2f7fd0','#ffd9b8'],fog:['#fbd8c0',170,520],sun:'#fff6d0',light:'#fff0d0',gnd:['#b98fa8','#fff6ec'],amp:7,wave:0,rock:['#ff6f59','#25c2b5','#ffd166'],decor:'market',air:'mist',song:4,next:['dunas'],secret:['gelo'],waves:[5,6,7,8],aces:3,secretTxt:'As 3 casas de pé',
 brief:'Voo livre. Proteja as três casas-balão dos caçadores e derrube o Trio Ferrugem.',
 say:[['lume','Aqui dá para voar em qualquer direção. Use o radar!'],['breu','As casas-balão são o alvo deles. Não deixe chegarem perto.']]},
{id:'abismo',name:'Abismo Lanterna',kind:'rail',veh:'raia',at:[43,86],map:'.gsvmbapsgmtvsmwgpxbsavmgdspmvgwsabmxsgvpm',goal:120,speed:34,
 sky:['#041a2e','#0d5566'],fog:['#0a3f50',30,170],sun:'#0e6a7a',light:'#7fe6e0',gnd:['#0a2c3a','#1c6a68'],amp:4.4,wave:0,wall:16,rock:['#7a68a8','#3f9a98','#b8648e'],decor:'kelp',air:'bubble',song:2,boss:'eel',next:['forja'],secret:['forja','anel'],
 brief:'Mergulho na Raia, um submarino lento e escuro. A Mira custa metade da energia lá embaixo.',
 say:[['breu','A Raia desliza mais que voa. Antecipe as curvas.'],['tico','Sensores no escuro: use a Mira, ela enxerga por nós.'],['cobre','No fundo do mar ninguém ouve um passarinho piar.']]},
{id:'dunas',name:'Dunas do Relojoeiro',kind:'rail',veh:'besouro',at:[43,56],map:'.gtvodptbgvmohstdcgtovbwspgtdhvoctmgtbovdtg',goal:85,speed:38,
 sky:['#3f7fa8','#ffe0a0'],fog:['#f5cf90',80,280],sun:'#fffbe0',light:'#ffe6b0',gnd:['#a8683a','#ecc88c'],amp:3,wave:0,wall:9,rock:['#8c5a3c','#b8763e','#d9a05b'],decor:'gear',air:'dust',song:3,boss:'colosso',next:['forja'],secret:['anel'],
 brief:'Em terra, com o Besouro. Para cima salta: pule rochas, minas e ondas de choque.',
 say:[['zeca','Sem asas hoje! Aperte para cima e o Besouro salta.'],['breu','O canhão dele mira sozinho em quem voa alto.'],['cobre','Cada grão desta areia já foi uma engrenagem minha.']]},
{id:'gelo',name:'Geleira Suspensa',kind:'rail',veh:'ave',at:[43,18],map:'.vwgxasbpwvhsmgcaxwtdgbvpsxwagmdhcvwbsxgtap',goal:85,speed:47,
 sky:['#27509c','#c4e2ec'],fog:['#b9dae6',80,280],sun:'#ffffff',light:'#e8f6ff',gnd:['#5f9cc4','#f0f8ff'],amp:3.8,wave:0,wall:20,rock:['#9fd4ea','#e6f7fc','#6fa8cf'],decor:'ice',air:'snow',song:1,boss:'moinho',next:['anel'],secret:['anel','forja'],
 brief:'Vento, neve e comportas de gelo na rota mais rápida do arquipélago.',
 say:[['lume','Rajadas fortes. Se o vento empurrar, compense com calma.'],['zeca','Meu bigode congelou. Vamos logo com isso!'],['cobre','O frio conserva muito bem a sucata.']]},
{id:'anel',name:'Anel dos Naufrágios',kind:'rail',veh:'ave',at:[62,30],map:'.ovgoxcbsomdvohwgoxsctboavmdogxchsovobdgxcm',goal:90,speed:46,space:1,
 sky:['#0b0d2b','#4a2a6a'],fog:['#2c1d4c',110,300],sun:'#ffb9a0',light:'#ffd8e8',gnd:['#000','#000'],amp:0,wave:0,rock:['#7a7f9c','#9a86a8','#5a5f80'],decor:'wreck',air:'star',song:2,boss:'baleia',next:['porto'],secret:['porto','tempestade'],
 brief:'Acima do céu, entre navios partidos. As rochas podem ser destruídas.',
 say:[['tico','Sem chão e sem ar. Só sucata, até onde eu consigo contar.'],['lume','Meu avô navegou num desses. Vamos tirar as máquinas daqui.'],['cobre','Todo navio que afundei continua trabalhando para mim.']]},
{id:'forja',name:'Forja Vermelha',kind:'rail',veh:'ave',at:[62,74],map:'.evtgepdbvweschgmteapvxebdwgectvhsepgdbevcwg',goal:65,speed:44,
 sky:['#2a0f1e','#c23b22'],fog:['#8f2c20',70,250],sun:'#ffb03a',light:'#ffb080',gnd:['#2a1418','#ff6a1f'],amp:3,wave:1,wall:13,rock:['#4a2a30','#6b3a34','#38202a'],decor:'forge',air:'ember',song:3,boss:'martelo',next:['tempestade'],secret:['porto'],
 brief:'O coração da fábrica do Almirante. Colunas de fogo sobem sem pedir licença.',
 say:[['breu','Viu a luz no chão? Saia de cima antes que exploda.'],['zeca','Está quente até para mim!'],['cobre','Aqui eu derreto sóis. Um pássaro é só tempero.']]},
{id:'porto',name:'Porto Orbital',kind:'arena',veh:'ave',at:[79,36],goal:40,speed:40,space:1,
 sky:['#071426','#1f5a78'],fog:['#153c58',180,560],sun:'#ffe9b0',light:'#d8f0ff',gnd:['#000','#000'],amp:0,wave:0,rock:['#5f7f98','#8aa4b8','#3e5a74'],decor:'station',air:'star',song:4,next:['tempestade'],secret:[],gens:4,aces:1,limit:240,secretTxt:'Vencer em menos de 4 minutos',
 brief:'Voo livre. Destrua os quatro geradores que protegem o Almirante e vença a Capitã Ferrugem.',
 say:[['tico','Quatro geradores no radar, em amarelo. Sem eles, o Almirante fica sem armadura.'],['ferrugem','Você derrubou meu trio. Agora é comigo.']]},
{id:'tempestade',name:'Olho da Tempestade',kind:'rail',veh:'ave',at:[93,58],map:'.xdvtcpasbmhdxwgvtadpcsxemdbgvathoxdwscvtpgebxdmcvg',goal:115,speed:46,
 sky:['#0c1a38','#3f8a94'],fog:['#2f6d7e',80,280],sun:'#c9fff0',light:'#bff5ee',gnd:['#14324f','#2f7f8c'],amp:4,wave:1,rock:['#51698a','#7a90a8','#3e5474'],decor:'tower',air:'rain',song:2,boss:'farol',next:[],secret:[],
 brief:'O Farol Cego guarda a luz roubada. Derrube os geradores do Porto Orbital antes, se quiser encarar o próprio Almirante.',
 say:[['breu','É aqui que ele guarda o sol. Apague aquele farol.'],['lume','Estamos com você até o fim.'],['cobre','Chega de brincar. Acendam o Farol!']]}];

const face=(bg,s)=>`<rect width="60" height="60" fill="${bg}"/>${s}`;
const WHO={
breu:['Dona Breu, mecânica',face('#25c2b5','<path d="M8 60q4-16 22-16t22 16z" fill="#ff5a3c"/><circle cx="30" cy="30" r="16" fill="#8a4b2f"/><path d="M12 28q0-20 18-20t18 20q-8-9-18-9t-18 9z" fill="#e9e4da"/><rect x="13" y="24" width="34" height="11" rx="5" fill="#0c2b3a"/><circle cx="22" cy="29.500" r="4" fill="#ffd166"/><circle cx="38" cy="29.500" r="4" fill="#ffd166"/><path d="M24 40q6 4 12 0" stroke="#3a1a10" stroke-width="2" fill="none"/>')],
tico:['Tico, copiloto',face('#ffd166','<path d="M30 14V5" stroke="#0c2b3a" stroke-width="3"/><circle cx="30" cy="6" r="4" fill="#ff5a3c"/><rect x="11" y="15" width="38" height="31" rx="9" fill="#fff1d6"/><rect x="16" y="21" width="28" height="16" rx="7" fill="#0c2b3a"/><path d="M21 31q3-5 6 0M33 31q3-5 6 0" stroke="#25c2b5" stroke-width="3" fill="none"/><path d="M18 60v-11h24v11z" fill="#d9c9a8"/>')],
zeca:['Zeca Trovão, ala esquerda',face('#ff8f5a','<path d="M6 60q4-15 24-15t24 15z" fill="#17495e"/><circle cx="30" cy="29" r="16" fill="#e0a274"/><path d="M13 25q1-17 17-17t17 17z" fill="#3a2a22"/><circle cx="23" cy="29" r="2.200" fill="#2a1a14"/><circle cx="37" cy="29" r="2.200" fill="#2a1a14"/><path d="M16 38q7-7 14-2 7-5 14 2-7 4-14 1-7 3-14-1z" fill="#3a2a22"/><rect x="9" y="23" width="7" height="13" rx="3" fill="#ffd166"/><rect x="44" y="23" width="7" height="13" rx="3" fill="#ffd166"/>')],
lume:['Lume, ala direita',face('#8fd3ff','<path d="M10 52q-4-40 20-42t20 42z" fill="#6b3fa0"/><path d="M8 60q4-13 22-13t22 13z" fill="#fff1d6"/><circle cx="30" cy="31" r="14" fill="#c98a62"/><path d="M15 29q4-16 17-15 12 1 13 14-10-1-16-8-4 7-14 9z" fill="#6b3fa0"/><circle cx="25" cy="32" r="2.200" fill="#2a1a14"/><circle cx="36" cy="32" r="2.200" fill="#2a1a14"/><path d="M26 39q4 3 8 0" stroke="#6a2a20" stroke-width="2" fill="none"/>')],
ferrugem:['Capitã Ferrugem',face('#3c1f2c','<path d="M6 60q4-15 24-15t24 15z" fill="#7a2a1c"/><path d="M12 52q-2-40 18-42t18 42z" fill="#d0562a"/><circle cx="30" cy="30" r="14" fill="#f0c8a8"/><path d="M14 24h32v7h-32z" fill="#4a2233"/><circle cx="23" cy="27.500" r="5" fill="#ff5a3c"/><circle cx="37" cy="27.500" r="5" fill="#ff5a3c"/><path d="M25 39h10" stroke="#5a1a14" stroke-width="2.500"/>')],
cobre:['Almirante Cobre',face('#5b2a3e','<path d="M6 60q4-16 24-16t24 16z" fill="#8f4a22"/><circle cx="30" cy="28" r="20" fill="#c9743a"/><circle cx="30" cy="29" r="12" fill="#2a1320"/><path d="M22 27l6 3M38 27l-6 3" stroke="#ff5a3c" stroke-width="3"/><circle cx="30" cy="29" r="13" fill="none" stroke="#f0b070" stroke-width="3"/><path d="M14 11l8 6 8-10 8 10 8-6-3 12h-26z" fill="#f0b070"/>')]};

/* retratos esculpidos no lugar dos desenhos, quando o arquivo existe */
const foto=k=>window.RETRATOS&&RETRATOS[k]?`<image href="${RETRATOS[k]}" width="60" height="60"/>`:'';for(const k in WHO)WHO[k][1]=foto(k)||WHO[k][1];
const DIF=[['calma',.6,1.5],['normal',1,1],['feroz',1.5,.68]];
const COST=[120,260,450];
const UPG=[['canhao','Canhão','Mais dano por tiro. No nível 3, um terceiro cano.'],['escudo','Escudo','Mais 25 de escudo por nível.'],['motor','Motor','A energia volta mais rápido.'],['mira','Mira','Mais um projétil teleguiado por nível.'],['ima','Prisma','Atrai sementes de longe e começa com mais pulsos.']];
/* músicas próprias: graus da escala, tocadas pelo sequenciador */
const SONGS=[
{bpm:138,root:57,ch:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],mel:[7,-1,10,12,-1,10,7,-1,3,-1,5,7,-1,5,2,-1]},
{bpm:128,root:52,ch:[[0,3,7],[1,5,8],[-2,1,5],[0,3,7]],mel:[12,-1,-1,8,7,-1,5,-1,7,8,-1,5,3,-1,1,-1]},
{bpm:118,root:50,ch:[[0,3,7],[0,3,8],[-2,2,5],[-5,-1,2]],mel:[0,-1,7,-1,3,-1,-1,10,-1,8,-1,7,3,-1,2,-1]},
{bpm:150,root:55,ch:[[0,3,7],[0,3,7],[-2,2,5],[-4,0,3]],mel:[0,0,-1,3,-1,5,3,-1,7,-1,5,3,-1,0,-1,-2]},
{bpm:146,root:60,ch:[[0,4,7],[-3,0,4],[5,9,12],[-5,-1,2]],mel:[7,-1,4,7,-1,9,12,-1,11,-1,9,7,-1,4,2,-1]},
{bpm:164,root:48,ch:[[0,3,7],[1,4,8],[0,3,7],[-1,3,6]],mel:[12,12,-1,11,-1,8,-1,7,12,-1,13,-1,8,-1,7,6]},
{bpm:96,root:57,ch:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]],mel:[4,-1,-1,7,-1,-1,9,-1,7,-1,-1,4,-1,2,-1,-1]}];
