// Cenas com movimento: quem anda, para onde a câmera olha, tremor, clarão e poses, casados com as falas.
// ROTEIRO: cena → { número da fala: 'comandos' }. Os comandos rodam antes daquela fala; "fim" roda depois da última.
//   foco quem|chefe|grupo [zoom]   anda quem dx dz [vel]   (em relação ao lugar do grupo; dz negativo = para a frente)
//   perto quem alvo dist           vira quem alvo          pose quem quadro|-        pula quem
//   entra quem dx dz               sai quem                troca quem novo           treme força     clarao cor     escuro 0..1
//   some quem / volta quem         traz quem dx dz        fica quem (não sai no fim da cena)
//   brilho quem cor                som nome                musica nome               espera segundos
const ROTEIRO = {
  intro: { 0: 'escuro .97; foco teo .62; som onda; espera .9', 1: 'treme .5; som onda; espera .3', 3: 'clarao #ffe6c0; escuro .25; vira teo baixo; pula teo; espera .3', 4: 'treme .6; som fire; clarao #ffb35c; foco teo 1.15; vira teo cima; pula teo; espera .4', 5: 'brilho teo #ffb35c; clarao #ffe0a0; foco grupo 1.5; espera .5', 6: 'escuro .15; entra ninguem1 .3 11; foco ninguem1 .72; som onda; espera 1', 7: 'foco teo .72; vira teo baixo; pula teo', 8: 'foco ninguem1 .72; espera .4; clarao #bfe9ff; som onda; sai ninguem1; espera .6', 9: 'escuro 0; foco teo .9; vira teo cima' },
  bere0: { 0: 'foco bere .8' }, thor0: { 0: 'foco thor .72; treme .35; pula thor' },
  chefe_norte: { 0: 'foco chefe .78; pose chefe w; treme .6; som boom; espera .5', 1: 'pose chefe -; foco teo .75; pula teo', 2: 'foco grupo .85; forma chefe', fim: 'foco chefe .7; pose chefe w; treme .4; espera .5' },
  venceu_norte: { 0: 'forma lado; clarao #dff6ff; som fire; pose sigrun win; brilho sigrun #ffe28a', 1: 'pose sigrun -; treme .7; clarao #fff3b8; som boom', 2: 'foco iara .8' },
  chefe_sol: { 0: 'foco chefe .78; escuro .45; pose chefe w; som zap; espera .5', 1: 'foco grupo .85; forma chefe', fim: 'escuro 0; foco chefe .7; pose chefe w; espera .4' },
  venceu_sol: { 0: 'forma lado; clarao #ffe2a8; brilho anubis #ffcf5e', 1: 'pose anubis cast; som heal', 2: 'pose anubis -' },
  chefe: { 0: 'foco chefe .75; brilho chefe #ffb35c; espera .6; pula teo', 1: 'foco grupo .85; forma chefe', fim: 'foco chefe .7; pose chefe w; treme .6; som boom; espera .5' },
  venceu: { 0: 'forma lado; brilho teo #ffb35c; pose teo cast; clarao #ffe0a0; som fire', 1: 'pose teo -; foco iara .75; perto iara teo 1', 2: 'foco teo .75', 3: 'foco iara .7' },
  bereFim: { 0: 'foco teo .8; pose teo win', 1: 'pose teo -; foco bere .75', 4: 'clarao #ffe9b0; som fire; foco bere .7' },
  c2tonho: { 1: 'foco tonho .8; escuro .3', 4: 'foco teo .8; pula teo', 5: 'foco tonho .75', 8: 'escuro 0; foco grupo 1' },
  c2chega: { 0: 'foco sigrun .8; pula sigrun', 1: 'entra thor 1.5 -1.7; foco thor .72; som boom; treme .4; pula thor', 2: 'foco grupo 1.25; espera .4', 3: 'foco iara .8', fim: 'sai thor' }, sol_chega: { 0: 'foco sigrun .72; pula sigrun; espera .25; pula sigrun', 1: 'foco iara .75', 2: 'foco sigrun .7; pula sigrun', 3: 'foco teo .75; vira teo sigrun', 4: 'foco sigrun .68; pula sigrun' },
  odin0: { 0: 'foco andarilho .75', 3: 'pula sigrun; foco sigrun .75', 4: 'foco andarilho .75', 6: 'escuro .35; treme .3; som boom', 8: 'escuro 0' },
  mina_chega: { 0: 'foco grupo 1.2; escuro .25; treme .25; som boom; espera .4', 2: 'escuro 0; foco grupo .9; forma frente' },
  antes_fornalha: { 0: 'foco chefe .75; treme .5; som fire; espera .3; forma chefe', 1: 'pose chefe w; treme .4', 2: 'foco teo .75', 3: 'foco chefe .7; pose chefe -' },
  depois_fornalha: { 0: 'entra brokk -1.2 -2.2; entra sindri 1.2 -2.2; forma lado; pose chefe x; foco brokk .75', 1: 'foco sindri .75; pula sindri', 3: 'foco sindri .75; pula sindri', 7: 'foco sindri .75', fim: 'sai brokk; sai sindri' },
  sindri2: { 0: 'pula sindri', 2: 'escuro .35; som hit; espera .25; som hit; espera .25; som fire; clarao #ffe2a8; espera .2', 3: 'escuro 0; brilho sindri #cfeaff', 5: 'foco sigrun .75' },
  gata_ok: { 0: 'foco gata .6; escuro .3; espera .5; som hit; espera .3; som hit; espera .3; som hit', 1: 'escuro 0; pula iara' },
  // ----- Fenrir -----
  lyngvi_chega: { 0: 'foco grupo 1.35; espera .6', 1: 'foco sigrun .8', 2: 'foco teo .8', 3: 'foco sigrun .72' },
  antes_fenrir: { 0: 'foco chefe 1.3; escuro .35; som uivo; pose chefe w; treme .9; espera 1; foco chefe .72; pose chefe -', 1: 'forma chefe; foco teo .75; pose teo a1', 2: 'foco chefe .62; pose chefe w; treme .7; som uivo; espera .3', 3: 'pose teo -; foco sigrun .75; anda sigrun 0 -.9', 4: 'foco chefe .7; pose chefe -', fim: 'escuro 0; pose chefe s; treme 1; som uivo; clarao #ff5a5a; espera .6' },
  depois_fenrir: { 0: 'forma lado; pose chefe h; foco chefe .75; escuro .2', 1: 'foco sigrun .72; perto sigrun chefe 1.9; espera .2', 2: 'foco chefe .85; pose chefe -; brilho sigrun #cfeaff; espera .8', 3: 'foco sigrun .7; pose sigrun cast', 4: 'pose sigrun -; foco chefe .65; espera .7', 5: 'brilho chefe #cfeaff; som heal; clarao #eaf6ff; espera .4', 6: 'escuro 0; foco chefe .75', 7: 'foco grupo 1.3; escuro .45; som boom; treme .3; espera .4', 8: 'escuro 0; foco iara .75; pula iara', 9: 'foco chefe .72; treme .3', fim: 'pose chefe s; som uivo; treme .7; espera .9; pose chefe -' },
  fenrir1: { 0: 'foco sigrun .72', 1: 'foco chefe .66; espera .3' },
  carinho: { 0: 'traz ari .9 -1; foco ari .7', 1: 'foco anubis .68; vira anubis ari', 2: 'foco ari .68', 3: 'anda ari 1.6 -1 1.1; foco anubis .62; espera .9', 4: 'traz ari 1.2 -.6; perto anubis ari .8; foco anubis .62; espera .5', 5: 'pula anubis; som ok; foco anubis .56; espera .4', 6: 'foco anubis .52', 7: 'foco sigrun .68', 8: 'foco anubis .6; pula anubis; treme .3' },
  // ----- raízes e Hel -----
  urd_chega: { 0: 'foco grupo 1.4; espera .6' }, urd0: { 0: 'foco urd .8', 1: 'foco verdandi .8', 2: 'foco skuld .8; pula skuld', 3: 'foco grupo 1', 5: 'escuro .3; foco grupo 1.2', 8: 'escuro 0' },
  bigode: { 0: 'anda teo 0 -1.5 1.3; foco teo .8; espera .7', 1: 'foco sigrun .72', 2: 'foco anubis .72', 3: 'foco iara .72', 4: 'foco teo .5; vira teo iara; vira iara teo; vira sigrun teo; vira anubis teo; espera .6', 5: 'foco teo .58; pula teo', 6: 'foco teo .54; espera .3', 7: 'foco sigrun .68' },
  antes_filhote: { 0: 'foco chefe .75; pose chefe h; espera .4', 1: 'foco iara .75; anda iara .6 -.7', 2: 'forma chefe; pose chefe w; treme .4' },
  depois_filhote: { 0: 'forma lado; pose chefe h; perto iara chefe 1.4; foco iara .72; brilho iara #a7ffb0; som heal; espera .5', 1: 'pose chefe -', 2: 'foco grupo 1; brilho grupo #6fe6ff; som ok', 8: 'foco teo .65; escuro .35' },
  mimir_sim: { 0: 'foco teo .62; escuro .6; pose teo cast; espera .7; brilho teo #ffcf7a; clarao #ffe9c0; espera .5', 1: 'pose teo -; escuro .4', 2: 'perto iara teo .9; foco teo .6', 3: 'escuro 0; foco grupo .9' },
  hel_chega: { 0: 'foco grupo 1.35; escuro .2; espera .6', 2: 'foco iara .75' },
  antes_garm: { 0: 'foco chefe .72; treme .7; som boom; pose chefe w; espera .5', 1: 'pose chefe -; perto anubis chefe 2.2; foco anubis .78', 2: 'foco chefe .62; pose chefe s; treme 1; som uivo; clarao #ff5a5a; espera .3', 3: 'pula anubis; anda anubis .5 0 6; forma chefe' },
  depois_garm: { 0: 'forma lado; pose chefe -; foco chefe .75; pula chefe', 1: 'perto anubis chefe 1.7; pose anubis win' },
  antes_valvidro: { 0: 'entra hel 2.4 -2.2; foco hel .8', 1: 'foco chefe .65; clarao #ffffff; som zap; espera .4', 2: 'foco sigrun .72; pula sigrun; anda sigrun 0 -.8', 3: 'foco hel .8', fim: 'forma chefe; pose chefe w; sai hel; espera .3' },
  depois_valvidro: { 0: 'clarao #ffffff; som quebra; treme .6; troca chefe gondul; foco chefe .7; espera .6', 1: 'perto sigrun chefe .9; foco sigrun .68', 2: 'entra hel 2 -1.6; foco hel .8', 3: 'foco iara .72', 4: 'foco hel .75', 5: 'foco iara .6; escuro .35', 6: 'perto teo iara .9', 7: 'escuro 0; pose iara win', 8: 'pose iara -; foco hel .8; treme .3', fim: 'sai hel' },
  // ----- Kemet -----
  menfis_chega: { 0: 'foco grupo 1.4; espera .6', 1: 'foco anubis .75; anda anubis 0 -.8' },
  antes_ninguem1: { 0: 'escuro .4; foco chefe .75; clarao #ffffff; som quebra; espera .4; foco teo .75; pose teo a1', 1: 'pose teo -; foco chefe .68', 2: 'foco teo .75; forma chefe', 3: 'foco chefe .6; escuro .55; espera .4' , fim: 'escuro 0; clarao #ffffff; som quebra' },
  livro: { 0: 'foco grupo .8; brilho grupo #ffe9a8; som ok; espera .5', 1: 'foco iara .7', 2: 'escuro .35; foco iara .62', 5: 'treme .2; foco teo .72', 6: 'foco sigrun .72', 7: 'foco teo .62', 8: 'escuro .55; som zap; treme .5' },
  depois_ninguem1: { 0: 'forma lado; foco chefe .7; pose chefe -', 1: 'foco teo .7; pula teo', 2: 'foco chefe .7; pose chefe s; clarao #ffffff; som quebra; treme .8; espera .4; brilho chefe #ffffff; sai chefe', 3: 'foco anubis .75; pula anubis' },
  antes_serket: { 0: 'entra set 1.8 -1.6; foco set .75', 1: 'perto anubis set 1.1; foco anubis .75', 2: 'foco set .7', fim: 'foco chefe .72; pose chefe w; treme .7; som boom; sai set; forma chefe; espera .4' },
  depois_serket: { 0: 'forma lado; entra set 1.4 -1.4; foco set .75', 1: 'foco anubis .75; perto anubis set 1', 2: 'foco set .62; pula set; treme .3', 3: 'foco teo .75', 4: 'foco set .65; escuro .3', 6: 'foco anubis .68', 7: 'escuro 0; foco set .75', fim: 'sai set' },
  duat_chega: { 0: 'foco grupo 1.35; escuro .4; espera .6', 1: 'escuro .15; foco anubis .75' },
  antes_ammit: { 0: 'foco chefe .72; escuro .35; treme .5; som boom; espera .4', 1: 'pula teo; foco teo .8', 3: 'foco chefe .62; pose chefe w', 4: 'foco anubis .65; anda anubis 0 -.7', 5: 'foco sigrun .75; vira sigrun anubis; pula sigrun', 6: 'foco anubis .6' , fim: 'escuro 0; forma chefe; pose chefe s; treme .6' },
  depois_ammit: { 0: 'forma lado; pose chefe -', 1: 'foco teo .75; vira teo anubis', 3: 'perto teo anubis .9; foco teo .68' },
  antes_apofis2: { 0: 'foco chefe 1.25; escuro .45; treme .8; som boom; espera .8; foco chefe .75', 1: 'entra set -2.2 -1; foco set .75', 2: 'entra ninguem1 2.4 -2.6; foco ninguem1 .7; clarao #ffffff; som quebra', 3: 'foco ninguem1 .5; escuro .6; espera .6', 4: 'escuro .45; foco teo .72; anda teo 0 -.7', 5: 'foco ninguem1 .65', fim: 'sai ninguem1; sai set; escuro 0; forma chefe; pose chefe w; treme .8; som boom' },
  depois_apofis2: { 0: 'clarao #fff3b8; som quebra; treme .8; sai chefe; espera .3; clarao #ffd27a; espera .4', 1: 'forma lado; entra ramenino 0 -2; brilho ramenino #ffe28a; foco ramenino .65; pula ramenino', 2: 'foco grupo .9', 4: 'foco ramenino .7', 7: 'foco anubis .75; pose anubis win', fim: 'sai ramenino' },
  amanhecer: { 0: 'foco grupo 1.4; clarao #ffd27a; espera .7', 1: 'traz ramenino -1.1 -.9; foco ramenino .72; pula ramenino', 2: 'foco sigrun .72; vira sigrun ramenino', 3: 'foco ramenino .7; pula ramenino', 4: 'foco sigrun .68', 5: 'foco ramenino .68', 6: 'foco sigrun .58; escuro .3; espera .6; pose sigrun hurt; treme .2; som boom; espera .4', 7: 'escuro .1; foco iara .7', 8: 'foco anubis .68' },
  // ----- Ninguém -----
  caco_chega: { 0: 'foco grupo 1.45; espera .6', 1: 'foco iara .8' }, cora0: { 4: 'foco teo .7; escuro .25', 5: 'foco cora .75', 8: 'foco teo .7', fim: 'escuro 0' },
  limonada: { 0: 'forma lado; traz cora .3 -2.2; foco cora .75', 1: 'foco grupo 1; som ok', 2: 'foco iara .72', 3: 'foco cora .72', 4: 'foco cora .62; vira cora teo' }, limao_sim: { 0: 'foco teo .6; espera .4', 1: 'foco cora .6; espera .3', 2: 'pula cora; foco teo .54; espera .4' }, limao_nao: { 0: 'foco teo .6', 1: 'foco teo .52; pula teo; treme .3; espera .4', 2: 'foco cora .6' },
  torre_chega: { 0: 'foco grupo 1.3; clarao #ffffff; som quebra; espera .4', 1: 'pula sigrun; foco sigrun .75' },
  antes_ninguem2: { 0: 'foco chefe 1.2; escuro .35; espera .7; foco chefe .7', 1: 'foco teo .7; anda teo 0 -1.1; pose teo a1; pula teo', 2: 'pose teo -; foco chefe .6', 3: 'foco teo .65', 4: 'foco chefe .6', 5: 'foco iara .7', 6: 'foco chefe .58; pose chefe w; brilho chefe #ffffff; treme .4', fim: 'escuro 0; forma chefe; clarao #ffffff; som quebra; pose chefe s' },
  depois_ninguem2: { 0: 'forma lado; escuro .35; pose chefe h; foco chefe .75; espera .4; som quebra; treme .5; clarao #ffffff; troca chefe caetano; foco chefe .55; espera .9', 1: 'foco iara .65; pula iara', 2: 'foco teo .7; vira teo iara', 3: 'foco chefe .55; vira teo chefe; anda chefe 0 .7 1.2', 4: 'foco teo .6; pose teo a1', 5: 'pose teo -; foco chefe .5; espera .9; treme .5; som boom; escuro .6', 6: 'brilho chefe #ffffff', 7: 'perto chefe teo .8; foco teo .6; clarao #ffb35c; brilho teo #ffb35c; som fire; pose teo hurt; espera .6; escuro .75; som quebra; sai chefe; espera .5', 8: 'pose teo -; perto iara teo .8; foco teo .65; escuro .4', fim: 'escuro 0' },
  vidro_chega: { 0: 'foco grupo 1.45; escuro .2; espera .9', 1: 'foco teo .75; anda teo 0 -1', 2: 'foco iara .75; pula iara' },
  bere_vidro: { 1: 'foco teo .75', 2: 'foco iara .75', 4: 'foco iara .65; escuro .35', 5: 'foco teo .55; espera .8', 6: 'foco teo .6', 7: 'escuro 0; foco bere .7', 8: 'foco grupo .9' },
  // ----- provas -----
  antes_pteo: { 0: 'foco chefe .75; escuro .4; espera .5', 1: 'foco chefe .65', 2: 'foco teo .65', 4: 'escuro 0; pose teo a1; pula teo; forma chefe' }, depois_pteo: { 0: 'forma lado; clarao #ffe28a; brilho teo #ffe28a; som fire; pose teo cast; foco teo .65; espera .5', 1: 'pose teo win' },
  antes_psig: { 0: 'foco chefe .7', 1: 'foco sigrun .7; anda sigrun 0 -.7; pula sigrun', 3: 'foco sigrun .6; pose sigrun a1; treme .3; forma chefe' }, depois_psig: { 0: 'forma lado; clarao #ffffff; brilho sigrun #ffffff; som fire; foco sigrun .65', 1: 'pose sigrun win' },
  antes_panu: { 0: 'foco chefe .75', 1: 'foco anubis .65', 3: 'foco anubis .6; pose anubis cast; forma chefe' }, depois_panu: { 0: 'forma lado; clarao #c98cff; brilho anubis #c98cff; som fire; foco anubis .65; espera .4', 1: 'pose anubis win' },
  antes_piara: { 0: 'foco chefe .75', 1: 'foco iara .65; escuro .3', 3: 'escuro 0; foco iara .6', 4: 'forma chefe' }, depois_piara: { 0: 'forma lado; clarao #7fd8ff; brilho iara #7fd8ff; som fire; foco iara .65; espera .4', 1: 'pose iara win; pula iara' },
  bere_relume: { 0: 'escuro .45; foco bere .75', 1: 'brilho grupo #ffe28a; som ok; espera .4; brilho grupo #ffffff; som ok; espera .4; brilho grupo #c98cff; som ok; espera .4; brilho grupo #7fd8ff; som ok; espera .5', 2: 'escuro 0; clarao #fff3c0; som fire; treme .4; foco grupo 1.4; espera 1', 3: 'pula nino; foco nino .75' },
  vespera: { 0: 'escuro .5; foco grupo 1.5; som onda; espera .9', 1: 'foco teo .7' },
  vespera_iara: { 0: 'escuro .45; perto iara teo .9; foco iara .68; espera .5', 1: 'foco iara .62', 2: 'foco teo .64', 3: 'foco iara .6', 4: 'foco teo .6; vira teo iara', 5: 'foco iara .54; espera .3', 6: 'clarao #fff0c0; foco grupo 1.3; som onda; espera .8' },
  vespera_sigrun: { 0: 'escuro .45; perto sigrun teo 1.2; foco sigrun .72; pose sigrun a1; som hit; espera .3; pose sigrun a4; som hit; espera .3; pose sigrun -', 1: 'foco sigrun .64', 2: 'foco teo .64', 3: 'foco sigrun .58', 4: 'foco teo .58; vira teo sigrun', 5: 'foco sigrun .56; clarao #fff0c0' },
  vespera_anubis: { 0: 'escuro .45; perto anubis teo 1.2; foco anubis .75; som onda; espera .5', 1: 'foco teo .66', 2: 'foco anubis .62', 3: 'foco teo .62', 4: 'foco anubis .6; som ok', 5: 'foco anubis .54; espera .3', 6: 'foco teo .58', 7: 'foco anubis .56; clarao #fff0c0' },
  // ----- mistérios -----
  bere_mesa: { 0: 'foco bere .75', 2: 'foco bere .62', 3: 'foco bere .55; espera .5' }, sino_ouve: { 0: 'som sino; espera .9; som sino; espera .9; som sino; espera .6' },
  nau_chega: { 0: 'foco grupo 1.5; escuro .25; espera .6', 1: 'escuro 0; foco teo .8', 2: 'foco iara .75' }, antes_sineiro: { 0: 'foco chefe .8; som sino; treme .4; espera .5', 1: 'foco teo .75', 2: 'foco chefe .65; som sino; treme .6', fim: 'forma chefe; som sino; treme .6' },
  depois_sineiro: { 0: 'forma lado; pose chefe h; foco chefe .8', 2: 'foco teo .75', 3: 'foco chefe .7', 4: 'foco grupo 1.3; som sino; treme .4; espera .8; som sino; treme .4; espera .8; som sino; treme .7; espera .5', 5: 'foco anubis .7', 6: 'foco iara .65; escuro .2' },
  roubo0: { 0: 'escuro .85; espera 1; escuro 0; clarao #fff3d0', 1: 'traz sindri 1.4 -1; foco sindri .7; pula sindri; treme .3', 2: 'traz hilda -1.5 -1; foco hilda .75', 3: 'foco sigrun .7; pula sigrun', 4: 'foco iara .7' },
  antes_reflexo: { 0: 'volta helga; traz helga 1.5 .6; foco hilda .75', 1: 'foco sigrun .75; vira sigrun helga', 2: 'foco helga .7', 3: 'foco teo .7; vira teo helga', 4: 'foco helga .62', 5: 'clarao #bfe9ff; som quebra; some helga; entra reflexo 1.5 .6; foco reflexo .6; espera .6', 6: 'foco reflexo .52; vira reflexo teo', fim: 'treme .6; som onda' },
  depois_reflexo: { 0: 'some helga; entra reflexo 1.5 .4; foco reflexo .7', 2: 'foco teo .7', 3: 'foco reflexo .58', 4: 'foco iara .62; pula iara', 5: 'foco reflexo .55; treme .2; espera .3', fim: 'fica reflexo' },
  reflexo_nome: { 0: 'some helga; perto teo reflexo 1; foco teo .62', 1: 'foco reflexo .58', 2: 'foco teo .58', 3: 'foco reflexo .5; brilho reflexo #fff3c0; som heal; espera .4', 4: 'clarao #bfe9ff; som onda; brilho reflexo #bfe9ff; sai reflexo; espera .7', 5: 'volta helga; foco helga .75; pula helga; treme .3' },
  reflexo_manta: { 0: 'some helga; perto teo reflexo .9; foco teo .62', 1: 'foco reflexo .58; som ok; brilho reflexo #ffb35c; espera .4', 2: 'foco reflexo .54', 3: 'foco teo .58', 4: 'foco reflexo .52', 5: 'clarao #bfe9ff; som onda; sai reflexo; espera .6', 6: 'volta helga; foco helga .75; pula helga; treme .3' },
  reflexo_vai: { 0: 'some helga; foco teo .66; pose teo a1', 1: 'pose teo -; foco reflexo .56', 2: 'clarao #bfe9ff; som onda; sai reflexo; espera .5', 3: 'volta helga; foco helga .75; pula helga; treme .3' },
  hilda_certeza: { 0: 'traz hilda -1.2 -.9; foco hilda .72; pula hilda' }, hilda_palpite: { 0: 'traz hilda -1.2 -.9; foco hilda .72' },
  terceira: { 0: 'foco bere .75', 2: 'foco bere .65; brilho bere #ffd98a; som heal', 6: 'foco teo .7', 7: 'foco bere .65' }, ninov: { 1: 'foco ninov .65', 3: 'foco ninov .6; escuro .25', 5: 'escuro 0; foco ninov .65' }, pipa_fim: { 0: 'foco grupo 1; som heal; espera .6', 1: 'foco iara .7', 3: 'foco teo .7' },
  quarto: { 0: 'foco bere 1.1; espera .8', 1: 'foco bere .75', 2: 'espera .5', 3: 'foco teo .7', 4: 'foco bere .62', 5: 'foco caetano .6; espera .5', 7: 'foco caetano .58', 9: 'foco caetano .54; treme .2', 10: 'escuro .35; foco teo .54; som onda; espera .4', 11: 'foco caetano .5; espera .5', 12: 'escuro 0; foco iara .68' }, junta: { 0: 'foco teo .65; clarao #fff3c0; som sino', 2: 'foco teo .55; treme .4', 3: 'foco grupo 1.4; som onda; espera .9', 4: 'foco caetano .6', 5: 'foco bere .7' },
  tabua: { 0: 'perto teo cora 1.1; foco teo .75', 1: 'foco cora .75', 2: 'foco teo .62; som hit; clarao #fff3c0; espera .4', 3: 'foco cora .6', 4: 'foco teo .58', 5: 'foco cora .56', 6: 'foco teo .56', 7: 'foco cora .54', 8: 'foco grupo 1.1; som quebra; escuro .7; treme .5; espera .5', 9: 'entra mascara .4 -2.2; foco mascara .85; som boom; escuro .4', 10: 'foco teo .7; pula teo', 11: 'foco mascara .7', 12: 'foco mascara .6; treme .9; clarao #b9a8ff', 13: 'some cora; sai mascara; som quebra; escuro 0; foco grupo 1.1; espera .6', 14: 'foco iara .7' },
  nome: { 0: 'escuro .45; foco teo .56; espera .7', 1: 'escuro 0; clarao #fff3c0; som hit; foco bere .8; espera .3', 2: 'foco bere .62; pula bere; som heal', 3: 'foco caetano .56; espera .5', 4: 'foco teo .54', 5: 'foco iara .7', 6: 'foco caetano .6', 7: 'foco teo .62; pose teo win', fim: 'pose teo -' },
  palco_chega: { 0: 'escuro .5; foco grupo 1.6; espera 1; escuro .15', 1: 'foco anubis .7', 2: 'foco sigrun .7; pula sigrun', fim: 'escuro 0' },
  antes_elenco: { 0: 'escuro .45; foco chefe 1; espera .4', 1: 'escuro 0; clarao #bfe9ff; som quebra; entra avesso_sigrun -1.5 -2; entra avesso_iara 1.5 -2; entra avesso_anubis .9 -3; foco chefe .85; espera .6', 2: 'foco sigrun .7; pula sigrun', 3: 'foco iara .7', fim: 'forma chefe' }, depois_elenco: { 0: 'forma lado; foco chefe .8; som heal', 1: 'foco teo .7', 2: 'foco iara .7' },
  'antes_elenco?oet': { 0: 'escuro .45; foco chefe 1; espera .4', 1: 'escuro 0; clarao #bfe9ff; som quebra; entra avesso_sigrun -1.5 -2; entra avesso_iara 1.5 -2; entra avesso_anubis .9 -3; foco chefe .85; espera .6', 2: 'foco chefe .6', 3: 'foco avesso_iara 1; treme .4', 4: 'foco chefe .55; pula chefe; brilho chefe #fff3c0; som heal', 5: 'sai chefe; som onda; foco sigrun .7; pula sigrun', fim: 'forma lado' },
  'depois_elenco?oet': { 0: 'forma lado; entra reflexo 1.9 -.4; foco reflexo .75; som heal; espera .4', 1: 'pula reflexo; foco reflexo .66', 2: 'foco teo .66; vira teo reflexo', 3: 'foco reflexo .56; brilho reflexo #fff3c0', fim: 'sai reflexo' },
  'depois_elenco?manta': { 0: 'forma lado; foco chefe .8; som heal', 1: 'foco chefe .66', 2: 'foco teo .7', 3: 'foco iara .7' },
  antes_mascara: { 0: 'escuro .5; entra marina -1.3 -3; vira marina cima; foco chefe 1.1; espera .9', 1: 'foco chefe .75; escuro .3', 2: 'foco teo .65', 3: 'foco chefe .62; treme .7; som boom', 4: 'foco iara .62', 5: 'foco chefe .58; escuro .75; treme 1; som quebra', fim: 'escuro 0; forma chefe; clarao #b9a8ff' },
  depois_mascara: { 0: 'forma lado; pose chefe h; foco chefe .8; som hit; espera .4; som hit; espera .3; som hit', 1: 'foco chefe .7', 2: 'foco teo .65', 3: 'foco chefe .75; brilho chefe #ffe9a8; som heal; espera .5; brilho chefe #ffffff; som heal; espera .5; sai chefe; clarao #fff3c0; espera .4', 4: 'entra marina 0 -2.6; vira marina cima; fica marina; foco iara .7' },
  chama_cora: { 0: 'foco marina .7; espera .4' }, chama_marina: { 0: 'foco teo .56; treme .3', 1: 'vira marina teo; foco marina .6; clarao #fff3c0; som heal; espera .5' }, chama_mae: { 0: 'foco teo .52; espera .4', 1: 'vira marina teo; foco marina .58; pula marina; clarao #fff3c0; som heal; espera .4' },
  volta: { 0: 'perto marina teo .85; foco marina .6; espera .5', 1: 'foco teo .56', 2: 'foco marina .56', 5: 'foco teo .5; brilho teo #ffcf7a; som win; espera .9' },
  mesa: { 0: 'foco marina .8; espera .4', 1: 'foco bere .65', 2: 'foco grupo 1.5; som heal; foco bere 1.1; espera .7', 3: 'foco caetano .6; perto caetano marina 1; espera .5', 4: 'foco marina .55', 5: 'foco caetano .55', 6: 'foco marina .55', 7: 'foco nino .75; pula nino', 8: 'foco teo .62; pose teo win', 9: 'pose teo -; foco sigrun .68', 10: 'foco anubis .68', 11: 'foco bere .68; pula bere', 12: 'foco grupo 1.6; clarao #ffe9b0; som onda; espera 1.2' },
  // ----- o Mar de Antes -----
  mar_chega: { 0: 'foco grupo 1.5; escuro .45; espera 1', 1: 'som uivo; treme .35; espera .4', 2: 'escuro .15; foco sigrun .8; pula sigrun', 3: 'foco teo .75; anda teo 0 -1' },
  antes_eco: { 0: 'foco chefe .75; treme .8; som boom; espera .4', 1: 'foco iara .75' }, depois_eco: { 0: 'pose chefe h; foco chefe .75; brilho chefe #cfeaff; som heal; espera .5' },
  mar4_chega: { 0: 'foco teo .65; escuro .45; espera .6; som hit; espera .5; som hit' },
  antes_ninguem3: { 0: 'escuro .4; foco chefe 1.15; espera .9; foco chefe .7', 1: 'foco teo .7; anda teo 0 -.6 1.4', 2: 'foco chefe .6', 3: 'foco teo .6; anda teo 0 -.6 1.4', 4: 'foco chefe .55; treme .7; som boom; pose chefe h; brilho chefe #ffffff', 5: 'foco teo .55; pose teo a1; treme .4', fim: 'pose teo -; escuro 0; forma chefe; clarao #ffffff; som quebra' },
  depois_ninguem3: { 0: 'forma lado; escuro .35; pose chefe h; foco chefe .7; espera .5; clarao #ffffff; som quebra; troca chefe caetano; espera .5; perto teo chefe .8; foco teo .52; pose teo cast; espera .8; pose teo -', 1: 'foco teo .5', 2: 'foco chefe .5; espera .6', 3: 'foco teo .52', 4: 'clarao #ffe9c0; som heal; foco chefe .5; pula chefe', 5: 'foco teo .52; pose teo win', 6: 'pose teo -; escuro .6; brilho teo #ffcf7a; espera .9', 7: 'escuro .7; foco grupo 1.2; som hit; espera .35; som hit; espera .25; som hit; espera .5', 8: 'escuro .3; foco iara .75; pula iara; treme 1; som boom', fim: 'escuro 0' },
  antes_mar: { 0: 'foco chefe 1.5; escuro .5; treme 1.2; som boom; espera 1.1; foco chefe .75', 1: 'foco iara .65; anda iara .4 -1; pula iara', 2: 'foco chefe .65; treme .7; som boom', 3: 'foco teo .65', 4: 'foco chefe .6; treme .4', 5: 'foco sigrun .65; anda sigrun -.6 -.9; pula sigrun', fim: 'escuro 0; forma chefe; pose chefe w; treme 1.2; som boom; clarao #7fd8ff; espera .5' },
  depois_mar: { 0: 'forma lado; pose chefe h; foco chefe .8; escuro .3; espera .5', 1: 'foco iara .65; pula iara', 2: 'foco chefe 1.3; escuro 0; pose chefe -; brilho chefe #7fd8ff; som heal; espera .7; brilho chefe #7fd8ff; treme .3; som onda; espera .7', 3: 'foco chefe .75', 4: 'foco teo .7', 5: 'foco grupo 1.5; clarao #fff3c0; som onda; espera .8', 6: 'entra caetano 1.2 .2; foco caetano .65', 7: 'foco teo .6; pula teo', 8: 'foco caetano .65; pula caetano', fim: 'clarao #ffffff; espera .4' },
  fim_geral: { 0: 'foco bere 1.3; espera .8; foco bere .75; vira bere caetano', 1: 'foco caetano .62; perto caetano bere 1; espera .3', 2: 'foco bere .62', 3: 'foco nino .7; pula nino', 4: 'foco caetano .65', 5: 'foco anubis .7', 6: 'foco sigrun .7', 7: 'foco anubis .65', 8: 'foco teo .7; perto teo iara .9; vira teo cima; vira iara cima; espera .5', 9: 'foco iara .65; som onda; espera .6', fim: 'foco grupo 1.6; clarao #ffe9b0; som onda; espera 1.2' },
};
ROTEIRO['venceu_norte?sol'] = ROTEIRO.venceu_norte; ROTEIRO['venceu_sol?!norte'] = ROTEIRO.venceu_sol;
const TAU = Math.PI * 2;
export class Palco {
  /** m: acesso ao jogo { field, hero, mates, snd, person, tira, clarao, escuro, faixas } */
  constructor(m) { Object.assign(this, { m, foco: null, zoom: 1, quer: 1, treme: 0, anda: [], elenco: {}, chefe: null, on: 0, pula: 0, vel: 1, sumiu: new Set(), antes: [] }); }
  todos() { return [this.m.hero, ...this.m.mates]; }
  quem(n) { if (n === 'chefe') return this.chefe; const F = this.m.field; return this.todos().find(e => e.who === n) || this.elenco[n] || F.ents.find(e => e.who === n && !e.mon) || F.ents.find(e => e.id === n) || null; }
  /** espera que a pessoa pode pular */
  async espera(s) { let t = s * this.vel; while (t > 0 && !this.pula) { await new Promise(r => setTimeout(r, Math.min(60, t * 1000))); t -= .06; } }
  abre(nome, n) { this.on = 1; this.pula = 0; this.antes = Object.keys(this.elenco); this.roteiro = ROTEIRO[nome]; this.base = [this.m.hero.x, this.m.hero.z]; const h = this.m.hero, F = this.m.field; const W = F.def.world, cena = n > 2 || !!this.roteiro, abre = [[-1, .8], [1, .8], [.2, 1.5]]; /* quem ficou longe chega perto; quem estava escondido atrás do líder aparece ao lado dele */ this.m.mates.forEach((e, i) => { const d = Math.hypot(e.x - h.x, e.z - h.z); if (d < 4 && (d > .3 || !cena) || W && d >= 4) return; const k = W ? F.porte || 1 : 1, P = [h.x + abre[i][0] * k, h.z + abre[i][1] * k], [x, z] = W ? P : F.solo(...P), y = F.ground(x, z); if (y === null || W && !F.free(x, z, y, e)) return; Object.assign(e, { x, z, y, moving: false }); if (e.spr) e.spr.visible = true; this.olha(e, h.x, h.z); }); this.m.faixas(n > 2 || !!this.roteiro); }
  async fala(i, who, humor) {
    const R = this.roteiro, c = R?.[i]; if (c) await this.roda(c); const e = this.m.falante(who);
    // sem roteiro, a câmera só acompanha quem fala
    if (!c && e && !this.m.field.def.world) { this.foco = e; this.quer = R ? .74 : .9; } if (e && humor === 's') this.salta(e);
  }
  async fecha() { const c = this.roteiro?.fim; if (c && !this.pula) await this.roda(c); for (const k of Object.keys(this.elenco)) if (!this.elenco[k].fica || (this.pula && this.antes.includes(k))) this.tira(k); if (this.pula) { for (const e of this.sumiu) if (e.spr) e.spr.visible = true; this.sumiu.clear(); } this.firma(); this.solta(); }
  /** ninguém termina a cena no vazio: volta ao lugar de antes */
  firma() { const h = this.m.hero, F = this.m.field; if (!h || !this.base || F.def.world) return; const g = F.ground(h.x, h.z); if (g !== null && F.free(h.x, h.z, g)) return; const [x, z] = F.solo(h.x, h.z), y = F.ground(x, z); if (y !== null && Math.hypot(x - h.x, z - h.z) < 1.6) Object.assign(h, { x, z, y }); else Object.assign(h, { x: this.base[0], z: this.base[1], y: F.ground(...this.base) ?? h.y }); }
  solta() { this.foco = null; this.quer = 1; this.on = 0; this.roteiro = null; this.anda = []; for (const e of [...this.todos(), this.chefe]) if (e) { e.pose = null; e.moving = false; } this.m.escuro(0); this.m.faixas(false); }
  tira(k) { const e = this.elenco[k]; if (e) { this.m.tira(e); delete this.elenco[k]; } }
  salta(e) { e.salto = .34; }
  olha(e, x, z) { const dx = x - e.x, dz = z - e.z, A = this.m.field.bill, c = Math.cos(A), s = Math.sin(A); if (e.mon || e.fera) { e.flip = dx * c - dz * s > 0 ? 1 : -1; return; } e.look(dx * c - dz * s, -(dx * s + dz * c)); }
  vai(e, x, z, v = 3.2, alvo) { this.anda = this.anda.filter(a => a.e !== e); this.anda.push({ e, x, z, v, t: 0, alvo }); }
  async roda(txt) {
    const F = this.m.field, W = F.def.world;
    for (const q of txt.split(';').map(s => s.trim()).filter(Boolean)) {
      try { await this.faz(F, W, q.split(' ')); } catch (x) { console.warn('cena', q, x.message); }
    }
  }
  async faz(F, W, [c, a, b, d, f]) {
    { const e = a && this.quem(a);
      if (c === 'foco') { this.foco = a === 'grupo' ? null : e || this.foco; this.quer = +b || 1; }
      else if (c === 'espera') await this.espera(+a); else if (c === 'treme') this.treme = Math.max(this.treme, +a); else if (c === 'som') this.m.snd.sfx(a); else if (c === 'musica') this.m.snd.play(a);
      else if (c === 'clarao') this.m.clarao(a); else if (c === 'escuro') this.m.escuro(+a);
      else if (c === 'brilho') for (const u of a === 'grupo' ? this.todos() : e ? [e] : []) F.brilho?.(u.x, u.y + .8, u.z, b);
      else if (c === 'pula') { if (e) this.salta(e); } else if (c === 'pose') { if (e) e.pose = b === '-' ? null : b; }
      else if (c === 'vira') { if (e) { const t = this.quem(b); t ? this.olha(e, t.x, t.z) : e.face = b === 'cima' ? 'u' : 'd'; } }
      else if (c === 'anda') { if (e && !W) this.vai(e, e.x + +b, e.z + +d, +f || 3.2); }
      else if (c === 'perto') { const t = this.quem(b); if (e && t && !W) { const g = Math.hypot(e.x - t.x, e.z - t.z) || 1, k = +d; if (g > k + .15) this.vai(e, t.x + (e.x - t.x) / g * k, t.z + (e.z - t.z) / g * k, 3.6, t); else this.olha(e, t.x, t.z); } }
      else if (c === 'forma') this.forma(a);
      else if (c === 'some' || c === 'volta') { if (e?.spr) { e.spr.visible = c === 'volta'; this.sumiu[c === 'volta' ? 'delete' : 'add'](e); } } else if (c === 'fica') { if (e) e.fica = 1; }
      else if (c === 'traz') { if (e && !W && !this.todos().includes(e)) { const [x, z] = F.solo(this.base[0] + +b, this.base[1] + +d), y = F.ground(x, z); if (y !== null && Math.hypot(e.x - x, e.z - z) > 1) { Object.assign(e, { x, z, y, moving: false, dir: null }); if (e.home) e.home = [x, z]; } this.olha(e, this.m.hero.x, this.m.hero.z); } }
      else if (c === 'entra') { if (!e) { const p = F.solo(this.base[0] + +b, this.base[1] + +d), n = this.elenco[a] = this.m.person(a, { x: p[0], z: p[1], y: F.ground(...p) ?? this.m.hero.y }); F.brilho?.(p[0], n.y + .8, p[1], '#ffffff'); this.olha(n, this.m.hero.x, this.m.hero.z); } }
      else if (c === 'sai') { if (e) { F.brilho?.(e.x, e.y + .8, e.z, '#ffffff'); if (a === 'chefe') { this.m.tira(e); this.chefe = null; this.foco = null; } else this.tira(a); } }
      else if (c === 'troca') { if (e) { const n = this.m.person(b, { x: e.x, y: e.y, z: e.z }); this.olha(n, this.m.hero.x, this.m.hero.z); this.m.tira(e); this.elenco[b] = n; if (a === 'chefe') this.chefe = n; if (this.foco === e) this.foco = n; } }
    }
  }
  /** o grupo se arruma em linha diante do chefe, ou onde estiver */
  forma(tipo) {
    if (this.m.field.def.world) return; const c = tipo === 'frente' ? null : this.chefe, L = [[0, 0], [-1.15, .45], [1.15, .45], [.1, 1.25]], [bx, bz] = c ? [c.x, c.z + (c.mon ? 2.7 : 1.6)] : [this.m.hero.x, this.m.hero.z - (tipo === 'frente' ? .6 : 0)];
    this.todos().forEach((e, i) => { const x = bx + L[i][0], z = bz + L[i][1], h = this.m.field.ground(x, z); if (h !== null) this.vai(e, x, z, 3.8, c || { x, z: z - 2 }); });
  }
  step(dt) {
    this.zoom += (this.quer - this.zoom) * Math.min(1, dt * 3.4); this.treme = Math.max(0, this.treme - dt * 1.1); const F = this.m.field;
    for (const e of F.ents) if (e.salto > 0) { e.salto -= dt; e.hop = Math.max(0, Math.sin((1 - Math.max(0, e.salto) / .34) * Math.PI)) * .38; if (e.salto <= 0) e.hop = 0; }
    this.anda = this.anda.filter(a => { const e = a.e, dx = a.x - e.x, dz = a.z - e.z, d = Math.hypot(dx, dz), p = a.v * dt; a.t += dt; if (d <= p || a.t > 2.6 || this.pula) { if (d < 6 && (d <= p || this.pula)) { const h = F.ground(a.x, a.z); if (h !== null) { e.x = a.x; e.z = a.z; e.y = h; } } e.moving = false; if (a.alvo) this.olha(e, a.alvo.x, a.alvo.z); return false; } e.x += dx / d * p; e.z += dz / d * p; e.y = F.ground(e.x, e.z) ?? e.y; e.moving = true; this.olha(e, a.x, a.z); if (e.spr) e.spr.visible = true; return true; });
  }
  /** deslocamento do tremor, para somar à câmera */
  sacode() { const s = this.treme * .16; return [(Math.random() - .5) * s, (Math.random() - .5) * s]; }
}
export { ROTEIRO };
