// ===== Inicialização =====
window.addEventListener('load', () => {
  if (!window.THREE) { document.body.innerHTML = '<p style="padding:40px;font:16px sans-serif">Não foi possível carregar o motor 3D.</p>'; return; }
  try { G.init(); } catch (e) { document.getElementById('title').innerHTML = '<div style="padding:60px;color:#fff;font:18px sans-serif;text-align:center">Seu navegador não suporta WebGL, necessário para o jogo.<br><small>' + e.message + '</small></div>'; return; }
  UI.init();
  window.addEventListener('beforeunload', () => { if (G.running) G.save(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.running) G.save(); });
});
