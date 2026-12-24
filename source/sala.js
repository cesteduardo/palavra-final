/* Duelo online. Usa o canal em tempo real da página publicada: cada jogador mantém um
   estado público completo (presença) e os dois aparelhos calculam o mesmo resultado.
   Como o estado é sempre inteiro, uma mensagem perdida não estraga a partida.          */
const Sala = (() => {
  let sala = null, estado = 'ligando', aoMudar = () => {}, meu = null;
  const mudou = () => aoMudar();
  async function ligar(fn) {
    aoMudar = fn;
    const semResposta = setTimeout(() => { if (estado === 'ligando') { estado = 'fora'; mudou(); } }, 9000);
    try { sala = window.claude?.use ? await window.claude.use('room') : null; } catch { sala = null; }
    clearTimeout(semResposta);
    if (!sala) { estado = 'fora'; mudou(); return; }
    const caiu = () => { estado = 'fora'; mudou(); };
    sala.onConnection(v => { estado = v ? 'dentro' : 'ligando'; mudou(); }, caiu);
    sala.onPeers(() => { meu = sala.peers().find(p => p.sameTab)?.peer || meu; mudou(); }, caiu);
  }
  return {
    ligar,
    get estado() { return estado; }, get eu() { return meu; },
    publicar(d) { if (sala) sala.presence(d).catch(() => {}); },
    outros() { return sala ? sala.peers().filter(p => p.kind === 'viewer' && !p.sameTab && typeof p.presence.a === 'string') : []; },
    par(id) { return sala ? sala.peers().find(p => p.peer === id) : null; },
    conectado() { return !!sala && sala.connected(); },
  };
})();
