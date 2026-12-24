/* O corpo: um boneco articulado que veste as peças de sprites.js.
   Uma pose diz onde ficam quadril, tronco, cabeça, mãos e pés, qual é a expressão e para
   que lado o vento leva cabelo e capa. A arena não pula de uma pose para outra: leva cada
   articulação até lá com uma mola e pede aqui o desenho do meio do caminho.

   Medidas na grade do corpo: x de 0 a 15, chão em y = 31, personagem olhando para a direita. */

const CW = 48, CH = 50, BX = 16, BY = 17;          // quadro da arena e onde o corpo começa nele
const SW = 32, SH = 40;                            // miniatura: um recorte do quadro

const CABECA = `
....ssssssss....
...ssssssssss...
..ssssssssssss..
..ssssssssssss..
..ssssssssssss..
..ssssssssssss..
..dsssssssssss..
..dsssssssssss..
..ddssssssssss..
...ddsssssssd...
.....ddddddd....`;

// ---------- cores como números, para pintar direto nos pixels
const memoCor = new Map();
const tinta = h => { let v = memoCor.get(h); if (v === undefined) { const n = parseInt(h.slice(1), 16); memoCor.set(h, v = (255 << 24 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0); } return v; };
const juntar = (a, b, q) => { const f = d => ((a >> d & 255) * (1 - q) + (b >> d & 255) * q) | 0; return (255 << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };
const memoTom = [new Map(), new Map(), new Map(), new Map()], ALVO = ['#fff3cf', '#1b1248', '#150d2b', '#1b1248'].map(tinta), FORCA = [.3, .27, .8, .16];
/* 0 luz, 1 sombra, 2 contorno, 3 sombra leve */
const tom = (v, i) => { let r = memoTom[i].get(v); if (r === undefined) memoTom[i].set(v, r = juntar(v, ALVO[i], FORCA[i])); return r; };
const misturar = (a, b) => juntar(tinta(a), tinta(b), .4);
const paleta = o => { const p = {}; for (const k in o) p[k] = typeof o[k] === 'number' ? o[k] : tinta(o[k]); return p; };

/* Uma prancha tem os pixels prontos e uma camada solta. fundir() assenta a camada: ela
   ganha luz em cima e à direita, sombra embaixo e à esquerda, e escurece o que cobre. */
class Prancha {
  constructor(w, h, ox, oy) { Object.assign(this, { w, h, ox, oy, px:new Uint32Array(w * h), cam:new Uint32Array(w * h), feito:new Uint8Array(w * h) }); }
  limpar() { this.px.fill(0); this.cam.fill(0); }
  ponto(x, y, c) { x += this.ox; y += this.oy; if (x > 0 && y > 0 && x < this.w - 1 && y < this.h - 1) this.cam[y * this.w + x] = c; }
  ret(c, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.ponto(x + i, y + j, c); }
  fundir(luz = 0, sombra = 0) {
    const { w, px, cam, feito } = this, n = px.length;
    if (sombra) { feito.fill(0); for (let i = 0; i < n; i++) if (cam[i]) for (const k of sombra > 2 ? [i + w, i - 1, i + 1, i - w] : sombra > 1 ? [i + w, i - 1, i + w - 1] : [i + w]) if (px[k] && !cam[k] && !feito[k]) { feito[k] = 1; px[k] = tom(px[k], sombra > 2 ? 2 : 1); } }
    for (let i = 0; i < n; i++) { const c = cam[i]; if (!c) continue; px[i] = !luz ? c : !cam[i - w] || luz > 1 && !cam[i + 1] ? tom(c, 0) : !cam[i - 1] || !cam[i + w] ? tom(c, 3) : c; }
    cam.fill(0);
  }
  contornar() {
    const { w, h, px, cam } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (px[i]) continue; const c = (y < h - 1 && px[i + w]) || (x && px[i - 1]) || (x < w - 1 && px[i + 1]) || (y && px[i - w]); if (c) cam[i] = tom(c, 2); }
    for (let i = 0; i < px.length; i++) if (cam[i]) px[i] = cam[i]; cam.fill(0);
  }
  imagem() { return this.im ??= new ImageData(new Uint8ClampedArray(this.px.buffer), this.w, this.h); }   // sempre a mesma, sobre os mesmos pixels
}

/* Mapas em texto lidos uma vez: lista de x, y, letra. */
const memoMapa = new Map();
function lerMapa(m) {
  let r = memoMapa.get(m); if (r) return r; r = []; let y = 0, dx = 0;
  for (const l of m.split('\n')) { if (!l) continue; if (l[0] === '-') { dx += +l; continue; } for (let x = 0; x < l.length; x++) if (l[x] !== '.') r.push([x + dx, y, l[x]]); y++; }
  r.alt = y; memoMapa.set(m, r); return r;
}

// ---------- expressões: olhos (o), sobrancelha (s), boca (b), olhar (l), bochecha (c), cor do rosto (f)
const EXPR = {
  '':{}, pisca:{ o:'fecha' }, cima:{ l:[0, -1] }, baixo:{ l:[0, 1] }, tras:{ l:[-1, 0] },
  feliz:{ o:'arco', b:'ri' }, grito:{ s:'bravo', b:'grito' }, dor:{ o:'aperta', b:'dentes' }, susto:{ o:'salta', b:'oh', s:'alto' }, tonto:{ o:'xis', b:'lingua' },
  bravo:{ s:'bravo', b:'dentes', f:'#e0402c' }, medo:{ o:'salta', b:'treme', s:'triste', f:'#a9c4ea' }, triste:{ s:'triste', b:'treme' }, choro:{ o:'fecha', s:'triste', b:'berra' }, cansado:{ o:'meia', b:'sopro', s:'triste' }, inspira:{ o:'fecha', b:'fina' },
  aflito:{ s:'triste', b:'treme' }, emburrado:{ s:'bravo', b:'torta' }, zen:{ o:'calmo', b:'leve' }, prende:{ o:'aperta', b:'bico', c:1, f:'#d8436a' }, lingua:{ o:'pisque', b:'lingua' }, convencido:{ o:'meia', b:'canto', s:'um' }, boceja:{ o:'fecha', b:'berra' }, foco:{ s:'bravo', l:[0, 1] },
};

/* Jeito de ficar parado, um para cada temperamento.
   b, a: braço da frente e de trás [cotovelo x, y, mão x, y] a partir do ombro. fa: braço de trás passa pela frente do corpo. */
const JEITOS = [
  { b:[4, 3, 1, 5], a:[-3, 2, -4, 5], p:[2, 0], q:[-1, 0], i:-1, g:1 },                                              // mão na cintura, quadril solto
  { y:1, b:[4, 3, 2, 6], a:[-4, 3, -2, 6], p:[2, 0], q:[-2, 0], i:1, punho:1, r:'foco' },                             // pernas abertas, punhos fechados
  { y:1, b:[2, 4, -2, 2], a:[-2, 4, 4, 2], fa:1, i:-1, c:[0, 1], g:-1, q:[1, 0], p:[-1, 0], r:'aflito' },             // encolhido, mãos no peito
  { t:-1, b:[3, 4, -4, 4], a:[-2, 4, 4, 3], fa:1, i:-2, c:[-1, 0], g:-1, p:[2, 0], q:[-1, 0], r:'convencido' },       // queixo erguido, braços cruzados
  { b:[3, 4, -3, 2], a:[-3, 4, 5, 2], fa:1, r:'zen' },                                                                // palmas juntas
  { b:[4, 1, 8, 2], a:[-2, 4, 4, 2], fa:1, i:-1, g:1, curva:1, p:[3, 0], q:[-1, 0] },                                 // mão no peito, a outra oferecida
  { y:1, t:1, b:[3, 4, -4, 4], a:[-2, 4, 4, 4], fa:1, i:2, c:[1, 1], g:1, p:[1, 0], q:[-1, 0], r:'emburrado' },       // curvado, braços cruzados
  { b:[2, 4, 5, 0], a:[0, 4, 4, 1], fa:1, y:1, p:[3, 0], q:[-2, 0], i:2, punho:1, r:'foco' },                         // guarda de boxe
];

/* Poses. y: quadril desce; t: tronco encurta; i: inclina; c: cabeça; g: cabeça tomba;
   p, q: pé da frente e de trás; v: vento; w: o que está nas costas sobe ou desce; r: expressão. */
const POSES = {
  neutro:{ b:[2, 3, 2, 5], a:[-2, 3, -2, 5], p:[1, 0], q:[-1, 0] },
  parado0:{ base:1 },
  // digitar e tentar uma palavra
  teclaA:{ b:[1, 4, 4, 4], a:[1, 4, 6, 2], fa:1, i:1, r:'baixo' }, teclaB:{ b:[1, 3, 4, 2], a:[1, 4, 6, 4], fa:1, i:1, r:'baixo' },
  agacha:{ y:3, t:1, b:[-1, 3, -3, 5], a:[-2, 2, -5, 4], v:-1, w:1, asa:2, p:[1, 0], q:[-1, 0], r:'foco' },
  salta:{ t:-1, b:[3, -3, 3, -8], a:[-3, 2, -4, 4], p:[1, -1], q:[-2, -2], v:1, w:1, asa:3, r:'grito' },
  // golpe: recolhe, arma, solta, segue, volta
  arma1:{ y:1, i:-2, b:[-2, 1, -5, -1], a:[3, 3, 7, 2], fa:1, q:[-1, 0], v:1, r:'foco' },
  arma2:{ y:1, i:-3, b:[-3, -1, -6, -5], a:[4, 2, 8, 0], fa:1, p:[3, -4], q:[-1, 0], v:2, asa:2, r:'bravo' },
  lanca1:{ y:1, i:4, b:[4, -1, 9, 0], a:[-3, 1, -6, -1], p:[5, 0], q:[-3, 0], v:-4, w:-1, asa:-1, r:'grito', punho:1 },
  lanca2:{ y:2, i:5, g:1, b:[4, 3, 6, 7], a:[-4, 0, -7, -3], p:[5, 0], q:[-3, -1], v:-2, asa:0, r:'grito', punho:1 },
  volta:{ y:1, i:2, b:[2, 3, 3, 5], a:[-2, 3, -3, 4], p:[3, 0], q:[-1, 0], v:1, r:'convencido' },
  // apanhar: pancada, voo, tombo sentado, tontura, levantar
  impacto:{ y:1, i:-4, g:-1, b:[3, -1, 7, -3], a:[4, 0, 8, -2], fa:1, p:[2, 0], q:[-1, 0], v:3, asa:2, r:'dor' },
  branco:{ y:1, i:-4, g:-1, b:[3, -1, 7, -3], a:[4, 0, 8, -2], fa:1, p:[2, 0], q:[-1, 0], v:3, r:'dor', branco:1 },
  voa:{ i:-3, g:-1, b:[4, -2, 6, -6], a:[-3, -2, -3, -7], p:[6, -5], q:[5, -3], v:-2, w:-2, asa:3, r:'susto' },
  senta:{ y:4, i:-1, g:1, b:[2, 3, 3, 6], a:[-3, 2, -4, 6], p:[6, 0], q:[5, 0], v:1, r:'tonto' },
  sentaB:{ y:4, i:0, g:-1, c:[1, 1], b:[2, 3, 3, 6], a:[-3, 2, -4, 6], p:[6, -1], q:[5, 0], v:-1, r:'tonto' },
  levanta:{ y:2, i:3, b:[1, 3, 0, 6], a:[1, 4, 4, 5], p:[3, 0], q:[-1, 0], v:-1, r:'dor' },
  choqueA:{ t:-1, b:[4, 0, 6, -4], a:[-4, 0, -6, -4], p:[3, 0], q:[-3, 0], r:'susto', osso:1 }, choqueB:{ t:-1, b:[4, -1, 6, 3], a:[-4, -1, -6, 3], p:[3, 0], q:[-3, 0], v:0, r:'susto' },
  // comemorar
  viva1:{ t:-1, b:[3, -3, 3, -8], a:[-3, -3, -3, -8], v:0, asa:3, r:'feliz' }, viva2:{ y:2, t:1, b:[4, -1, 4, -5], a:[-4, -1, -4, -5], p:[1, 0], q:[-1, 0], v:1, w:1, asa:0, r:'feliz' },
  noAr:{ t:-1, b:[4, -3, 5, -7], a:[-4, -3, -5, -7], p:[3, -3], q:[-3, -3], v:1, w:1, asa:3, r:'feliz' },
  dancaE:{ y:1, i:-2, g:1, b:[-1, -2, -4, -6], a:[-3, 0, -6, -4], fa:0, p:[1, 0], q:[-2, 0], v:1, r:'feliz' }, dancaD:{ y:1, i:2, g:-1, b:[3, 0, 6, -4], a:[2, -1, 5, -6], p:[2, 0], q:[-1, 0], v:-1, r:'feliz' }, dancaM:{ b:[3, 3, 0, 5], a:[-3, 3, 0, 5], p:[0, -2], v:0, r:'feliz' },
  costas:{ b:[3, -2, 4, -6], a:[-3, -2, -4, -6], tras:1, asa:2 }, bola:{ y:0, t:3, i:1, c:[1, 1], b:[2, 4, 0, 7], a:[0, 4, 4, 7], fa:1, p:[1, -6], q:[1, -5], v:2, r:'prende' },
  luaA:{ i:-1, b:[3, -2, 0, -7], a:[-2, 3, -3, 5], p:[4, 0], q:[-3, -1], v:1, r:'convencido' }, luaB:{ i:-1, b:[3, -2, 0, -7], a:[-2, 3, -1, 6], p:[-1, -1], q:[2, 0], v:1, r:'convencido' },
  forca1:{ y:1, b:[4, 0, 5, -5], a:[-4, 0, -5, -5], p:[2, 0], q:[-2, 0], r:'convencido', punho:1 }, forca2:{ y:1, t:-1, b:[4, 0, 3, -5], a:[-4, 0, -3, -5], p:[2, 0], q:[-2, 0], r:'feliz', punho:1 },
  // perder e cair
  cambaleia:{ i:-3, g:-1, c:[-1, 0], b:[4, 1, 6, -2], a:[-4, 0, -6, -3], p:[4, -3], q:[-1, 0], v:-1, r:'tonto' }, caido:{ b:[4, 0, 7, -1], a:[-2, -2, -3, -5], p:[2, -1], q:[-1, 0], semCostas:1, r:'tonto' }, caidoB:{ b:[4, 0, 7, 1], a:[-2, -2, -3, -5], p:[4, -2], q:[-1, 0], semCostas:1, r:'tonto' },
  // sim, não, entrada
  naoE:{ c:[-1, 0], g:-1, b:[3, 2, 4, 0], a:[-3, 2, -4, 0], v:1, r:'pisca' }, naoD:{ c:[1, 0], g:1, b:[3, 2, 5, 1], a:[-3, 2, -5, 1], v:-1, r:'pisca' },
  queda:{ t:-1, b:[3, -3, 4, -8], a:[-3, -3, -4, -8], p:[0, -1], q:[-1, -2], v:0, w:-2, asa:4, r:'grito' }, aterra:{ y:5, t:2, i:1, b:[4, 3, 6, 6], a:[-4, 2, -7, 4], p:[3, 0], q:[-3, 0], v:1, w:2, asa:4, r:'foco' },
  // reações
  riA:{ i:-1, g:-1, c:[-1, -1], b:[2, 4, -3, 5], a:[-2, 4, 4, 5], fa:1, r:'feliz' }, riB:{ y:1, i:1, c:[0, 1], b:[2, 4, -3, 5], a:[-2, 4, 4, 5], fa:1, p:[1, 0], r:'feliz' },
  pisaA:{ i:-1, b:[3, 2, 5, -1], a:[-3, 2, -5, -1], p:[3, -5], v:0, r:'bravo', punho:1 }, pisaB:{ y:2, i:2, b:[3, 3, 4, 6], a:[-3, 3, -4, 6], p:[2, 0], q:[-1, 0], v:-1, w:1, r:'bravo', punho:1 },
  tremeA:{ y:2, t:1, i:-1, b:[1, 3, -2, -1], a:[-1, 3, 5, -1], fa:1, p:[-1, 0], q:[1, 0], r:'medo' }, tremeB:{ y:2, t:1, i:0, b:[1, 3, -3, 0], a:[-1, 3, 4, 0], fa:1, p:[-1, 0], q:[1, 0], v:1, r:'medo' },
  choraA:{ y:1, i:1, c:[0, 1], b:[3, 0, 0, -4], a:[-2, 1, 5, -4], fa:1, p:[-1, 0], r:'choro' }, choraB:{ y:2, t:1, i:1, c:[0, 1], b:[3, 0, 0, -4], a:[-2, 1, 5, -4], fa:1, p:[-1, 0], v:1, r:'choro' },
  provocaA:{ y:1, i:2, g:1, b:[3, 2, 8, 1], a:[-3, 3, 0, 5], p:[3, 0], q:[-1, 0], v:-1, r:'lingua' }, provocaB:{ y:1, i:1, b:[4, 3, 6, -2], a:[-3, 3, 0, 5], p:[3, 0], q:[-1, 0], r:'lingua' },
  medita:{ y:2, cruza:1, b:[3, 3, 3, 6], a:[-3, 3, -3, 6], v:0, w:-1, asa:2, r:'zen' }, meditaB:{ y:2, cruza:1, t:1, b:[3, 3, 3, 6], a:[-3, 3, -3, 6], v:1, asa:0, r:'zen' },
  drama:{ i:-3, g:-1, b:[4, -2, -1, -6], a:[-3, 1, -6, 3], p:[2, 0], v:-1, r:'choro' },
  suspiraA:{ t:-1, b:[1, 2, 2, 5], a:[-1, 2, -2, 5], asa:1, r:'inspira' }, suspiraB:{ y:1, t:1, i:2, g:1, c:[0, 1], b:[1, 4, 1, 7], a:[2, 4, 2, 7], v:-1, asa:4, r:'cansado' }, murcha:{ y:1, t:1, i:2, c:[0, 2], b:[1, 4, 2, 7], a:[2, 4, 3, 7], v:-1, asa:4, r:'triste' },
  bufaA:{ y:1, i:1, b:[3, 3, 3, 6], a:[-3, 3, -3, 6], p:[2, 0], q:[-2, 0], r:'bravo', punho:1 }, bufaB:{ y:1, t:-1, i:0, b:[4, 2, 5, 5], a:[-4, 2, -5, 5], p:[2, 0], q:[-2, 0], v:1, r:'bravo', punho:1 },
  prendeA:{ b:[2, 3, 3, 5], a:[-2, 3, -3, 5], r:'prende', punho:1 }, prendeB:{ t:-1, b:[3, 2, 5, 3], a:[-3, 2, -5, 3], p:[1, 0], q:[-1, 0], r:'prende', punho:1 },
  guardaA:{ y:1, i:1, b:[2, 4, 5, 0], a:[0, 4, 5, 1], fa:1, p:[3, 0], q:[-2, 0], r:'foco', punho:1 }, guardaB:{ y:2, i:2, b:[3, 4, 7, -1], a:[0, 4, 4, 2], fa:1, p:[3, 0], q:[-2, 0], v:-1, r:'foco', punho:1 },
  // gestos de quem espera
  olhaC:{ g:-1, b:[1, 3, 1, 6], a:[-1, 3, -1, 6], r:'cima' }, olhaB:{ g:1, i:1, b:[1, 3, 1, 6], a:[-1, 3, -1, 6], r:'baixo' }, olhaT:{ c:[-1, 0], b:[1, 3, 1, 6], a:[-1, 3, -1, 6], r:'tras' },
  cocaA:{ g:1, b:[5, 0, 3, -7], a:[-1, 3, -1, 6], r:'cima' }, cocaB:{ g:1, b:[5, -1, 3, -9], a:[-1, 3, -1, 6], r:'cima' }, boceja:{ t:-1, i:-1, g:-1, b:[4, -1, 3, -7], a:[-4, -2, -2, -8], r:'boceja' },
  pezinho:{ base:1, p:[1, -2] },
  pensa:{ i:1, g:1, b:[3, 4, 1, -2], a:[-1, 4, 5, 4], fa:1, p:[1, 0], r:'cima' }, aponta:{ i:2, b:[4, 0, 9, -1], a:[-3, 3, 0, 5], p:[2, 0], q:[-1, 0], r:'convencido', punho:1 },
  chamaA:{ i:1, b:[3, 2, 8, 0], a:[-3, 3, 0, 5], p:[2, 0], q:[-1, 0], r:'convencido' }, chamaB:{ i:0, g:-1, b:[4, 2, 4, -3], a:[-3, 3, 0, 5], p:[2, 0], q:[-1, 0], r:'convencido' },
  palmaA:{ y:1, b:[3, 2, 5, -1], a:[1, 3, 6, 0], fa:1, r:'feliz' }, palmaB:{ t:-1, b:[5, 0, 8, -4], a:[-3, 0, -5, -4], r:'feliz' },
  alongaE:{ t:-1, i:-2, g:-1, b:[2, -3, 0, -9], a:[-3, -3, -2, -9], r:'inspira' }, alongaD:{ t:-1, i:2, g:1, b:[3, -3, 3, -9], a:[-1, -3, 1, -9], r:'inspira' },
  // treinar, ler, roer as unhas, mandar beijo
  jabA:{ y:1, i:3, b:[4, 0, 9, -1], a:[0, 4, 4, 0], fa:1, p:[4, 0], q:[-3, 0], v:-2, r:'foco', punho:1 }, jabB:{ y:1, i:3, g:1, b:[1, 4, 3, 0], a:[6, 0, 12, -2], fa:1, p:[3, 0], q:[-2, -1], v:-2, r:'grito', punho:1 },
  poliA:{ t:-1, b:[4, -3, 2, -9], a:[-4, -3, -2, -9], p:[3, 0], q:[-3, 0], v:1, asa:3, r:'feliz' }, poliB:{ y:1, b:[2, 3, 3, 6], a:[-2, 3, -3, 6], v:0, asa:0, r:'foco' },
  le:{ g:1, c:[0, 1], b:[2, 4, 4, 2], a:[0, 4, 5, 3], fa:1, r:'baixo' }, roi:{ y:1, i:-1, b:[3, 3, 1, -3], a:[-1, 3, 4, -2], fa:1, p:[-1, 0], q:[1, 0], r:'medo' },
  beijo:{ i:-1, b:[4, 2, 2, -2], a:[-3, 3, 0, 5], q:[-1, -2], r:'prende' }, beijoB:{ i:3, b:[4, -1, 9, -2], a:[-4, 1, -6, -2], p:[3, 0], q:[-2, -2], v:-2, r:'feliz' },
  // erguer por cima da cabeça e descer com as duas mãos
  ergue:{ t:-1, i:-1, b:[2, -4, 1, -10], a:[-1, -4, 1, -10], p:[2, -2], q:[-1, 0], v:1, asa:3, r:'grito' }, desce:{ y:3, i:5, g:1, b:[5, 2, 9, 5], a:[5, 3, 8, 6], fa:1, p:[4, 0], q:[-4, 0], v:-4, w:-2, r:'grito' },
  // correr e frear
  correA:{ y:1, i:3, b:[3, 2, 6, -1], a:[-3, 1, -6, 3], p:[-3, -2], q:[4, 0], v:-3, w:1, asa:2, r:'foco' }, correB:{ t:-1, i:3, b:[1, 3, 3, 4], a:[-1, 3, -2, 5], p:[1, -3], q:[0, 0], v:-2, r:'foco' },
  correC:{ y:1, i:3, b:[-2, 2, -5, 3], a:[3, 2, 7, -1], fa:1, p:[4, 0], q:[-4, -2], v:-3, w:1, asa:2, r:'foco' }, correD:{ t:-1, i:3, b:[0, 3, 0, 5], a:[1, 3, 2, 4], fa:1, p:[0, 0], q:[0, -3], v:-2, r:'foco' },
  freia:{ y:2, i:-3, b:[3, 0, 7, -2], a:[-3, 1, -6, -2], p:[4, 0], q:[1, 0], v:3, w:-1, asa:3, r:'susto' },
  // malabarismo com letras: as duas mãos na frente da barriga, uma sobe quando a outra desce, olhos nas letras
  deCostas:{ b:[2, 3, 2, 5], a:[-2, 3, -2, 5], p:[1, 0], q:[-1, 0], tras:1 },     // de costas, braços soltos: para mostrar o que vai nas costas
  malaA:{ b:[2, 5, 6, 7], a:[1, 5, 5, 4], fa:1, p:[1, 0], q:[-1, 0], r:'cima' }, malaB:{ b:[2, 4, 6, 4], a:[1, 5, 5, 7], fa:1, p:[1, 0], q:[-1, 0], r:'cima' },
};
const NOMES = Object.keys(POSES), Q = Object.fromEntries(NOMES.map((n, i) => [n, i]));

/* Os números que uma mola pode mover, nesta ordem:
   0 quadril, 1 tronco, 2 inclinação, 3 e 4 cabeça, 5 tombo da cabeça, 6 a 9 pés, 10 vento,
   11 costas, 12 asas, 13 a 16 braço da frente, 17 a 20 braço de trás, 21 curva do tronco. */
const CANAIS = 22;
/* Junta a pose com o jeito de ficar parado do temperamento. Feito uma vez por pose e guardado. */
function resolver(v, pose) {
  let e = v.poses.get(pose); if (e) return e; e = pose; if (e.base) e = { ...v.jeito, ...e, r:e.r || v.jeito.r || '' };
  const { y = 0, t = 0, i = 0, c = [0, 0], g = 0, p = [0, 0], q = [0, 0], v:vento = 0, w = 0, asa = 1, r = '', curva = 0 } = e;
  e = { y, t, i, c, g, p, q, v:vento, w, asa, r, curva, b:e.b, a:e.a, fa:!!e.fa, punho:!!e.punho, tras:!!e.tras, cruza:!!e.cruza, osso:!!e.osso, branco:!!e.branco, semCostas:!!e.semCostas, vec:Float32Array.of(y, t, i, c[0], c[1], g, p[0], p[1], q[0], q[1], vento, w, asa, ...e.b, ...e.a, curva) };
  v.poses.set(pose, e); return e;
}

/* Separa uma vez por personagem tudo que as poses vão usar: peças e cores já convertidas. */
function vestir(av) {
  const A = id => av[CAMPO[id]], P = PELES[A('pele')], H = CABELOS_COR[A('corCabelo')], T = CORES[A('corTopo')], B = CORES[A('corBaixo')], C = CORES[A('corChapeu')], K = CORES[A('corCostas')], S = CORES[A('corPes')];
  const base = { ...FIXAS, s:P[0], d:P[1], b:'#2f7fd0', l:'#7fd083', L:'#3fa34d' }, topo = TOPOS[A('topo')], mg = topo.m;
  return {
    av, poses:new Map(), tipo:TIPOS[A('corpo')], pele:P.map(tinta), cabelo:H.map(tinta), sapato:S.map(tinta), corCostas:K.map(tinta), corado:misturar(P[0], '#e0563f'),
    manga:mg === 'nua' ? null : (mg === 'branca' ? ['#fffaf0', '#d9d2c4'] : T).map(tinta), longa:mg === 'longa', olhos:A('olhos'), boca:A('boca'), pes:A('pes'), jeito:JEITOS[A('jeito')],
    topo:lerMapa(topo.f), baixo:lerMapa(BAIXOS[A('baixo')].f), saia:A('baixo') === 2 || A('baixo') === 5, cab:CABELOS[A('cabelo')], ro:ROSTOS[A('rosto')], cos:COSTAS[A('costas')], ch:CHAPEUS[A('chapeu')], fechado:FECHADOS.has(A('chapeu')), careca:A('cabelo') === 10,
    pCorpo:paleta(base), pTopo:paleta({ ...base, c:T[0], C:T[1], x:T[2] }), pBaixo:paleta({ ...base, b:B[0], B:B[1], z:B[2] }), pCabelo:paleta({ ...base, h:H[0], H:H[1], l:H[2], r:misturar(P[0], H[0]) }), pChapeu:paleta({ ...base, c:C[0], C:C[1], x:C[2] }), pCostas:paleta({ ...base, c:K[0], C:K[1], x:K[2] }),
  };
}

const folha = new Prancha(CW, CH, BX, BY), K_ = tinta('#201a28'), W_ = tinta('#ffffff'), LINGUA = tinta('#e8708a'), GOELA = tinta('#8c2a2a');
const cabecaDe = new Int8Array(2), maoDe = new Int8Array(4), troncoDe = new Int8Array(2);   // onde ficaram, no último desenho, o centro da cabeça, a mão da frente e a de trás, o ombro e o quadril

/* Desenha uma pose na folha. v: personagem vestido. */
function posar(v, pose) {
  const F = folha, e = pose.vivo ? pose : resolver(v, pose), Z = v.tipo; F.limpar();
  /* Tipo físico: a perna comprida agacha na mesma proporção, para sentar no mesmo chão. */
  const { y, t, i:inc, c, g, p, q, v:vento, w, asa, r, curva } = e, quadril = e.cruza ? 25 + y : Math.min(29, Math.round(25 - Z.p + y * (4 + Z.p) / 4)), alt = Math.max(3, 7 + Z.t - t), ombro = quadril - alt;
  const lado = k => Math.round(inc * (1 - k / alt) + curva * Math.sin(k / alt * 3.14)), cx = Math.round(inc) + c[0], cy = ombro - 20 + c[1], vira = m => cx + Math.round(g * (14 - m) / 8), X = EXPR[r] || EXPR[''];
  /* Meia largura a mais em cada altura do tronco: ombros, barriga e o que sobra quando ele comprime. */
  const sobra = u => Z.o * (1 - u) + (Z.c + (t > 0 ? t * .55 : t * .3)) * Math.sin((.15 + .7 * u) * 3.14), bacia = Math.round(sobra(1) * 2) / 2;
  const largo = (x, y, d, cor, dx) => { const s = (4 + d) / 4, a = Math.round(8 + (x - 8) * s), b = Math.round(8 + (x - 7) * s); for (let n = a; n < b; n++) F.ponto(n + dx, y, cor); };
  const pele = e.r === 'bravo' || X.f ? X.f && v.pele.map(p => juntar(p, tinta(X.f), .28)) || v.pele : v.pele;
  cabecaDe[0] = 8 + cx + BX; cabecaDe[1] = 14 + cy + BY; troncoDe[0] = ombro + BY; troncoDe[1] = quadril + BY;
  const mapa = (m, y0, pal, dx, dy) => { for (const [x, k, l] of lerMapa(m)) { const c = pal[l]; if (c) F.ponto(x + dx(y0 + k, x, k), y0 + k + (typeof dy === 'function' ? dy(x, k) : dy), c); } };

  // ----- nas costas
  const costas = () => {
    const o = v.cos; if (!o.f || e.semCostas) return; const n = o.n, m = lerMapa(o.f[1]), y0 = o.f[0], dy = ombro - 20 + w;
    if (n === 'Capa') {                                      // a capa é desenhada linha a linha para poder ondular
      const [c, C, x] = v.corCostas, fim = 11 + Z.p + Z.t + (vento < -2 ? -1 : 0), o = Math.max(0, Z.o);
      for (let k = 0; k <= fim; k++) { const u = k / fim, a = Math.round(3 - o + lado(Math.min(k, alt)) * (1 - u) - u * 3.4 + vento * u * u * 2.4 + (k > 5 ? Math.sin(k * 1.1 + vento * 2) * .8 : 0)), b = Math.round(13 + o + lado(Math.min(k, alt)) * (1 - u) + u * 1.6 + vento * u * u * 1.6); for (let x2 = a; x2 <= b; x2++) F.ponto(x2, ombro + k, k === 0 ? x : (x2 - a) % 4 === 2 && k > 2 ? C : k === fim && (x2 - a) % 4 === 0 ? 0 : c); }
      F.fundir(1); return;
    }
    if (n.startsWith('Asas')) {
      const bate = x => Math.round((asa - 1) * Math.max(0, 5 - x) / 5);
      for (const [x, k, l] of m) { const c = v.pCostas[l]; if (c && x < 7) F.ponto(15 - x + lado(1) - 1, y0 + k + dy + bate(x), tom(c, 1)); } F.fundir();
      for (const [x, k, l] of m) { const c = v.pCostas[l]; if (c) F.ponto(x + lado(1), y0 + k + dy + bate(x), c); } F.fundir(1); return;
    }
    if (n === 'Balão') { for (const [x, k, l] of m) { const c = v.pCostas[l]; if (c) F.ponto(x + Math.round(vento * (20 - k) / 14) + lado(1), y0 + k + dy, c); } F.fundir(); return; }
    for (const [x, k, l] of m) { const c = v.pCostas[l], fogo = l === 'r' || l === 'y'; if (c) F.ponto(x + lado(Math.max(0, Math.min(alt, y0 + k - 20))), y0 + k + dy + (fogo && n[0] === 'M' && asa & 1 ? -1 : 0), c); }
    F.fundir(1);
  };
  const cabeloDeTras = sombra => { if (!v.cab.t) return; const n = lerMapa(v.cab.t[1]).alt; mapa(v.cab.t[1], v.cab.t[0], v.pCabelo, (y, x, k) => vira(Math.min(y, 14)) + Math.round(vento * Math.pow(k / n, 1.4) * 1.5), cy); F.fundir(1, sombra); };

  // ----- braço: ombro, cotovelo, mão. Duas passadas: a sombra e, por cima, a luz.
  const braco = (x0, b0, frente) => {
    const L = Z.b, b = [Math.round(b0[0] * L), Math.round(b0[1] * L), Math.round(b0[2] * L), Math.round(b0[3] * L)], G = Z.m; x0 += x0 > 8 ? Z.o - G + 2 : -Z.o;
    const pts = [], x1 = x0 + lado(1), y1 = ombro + 1, liga = (ax, ay, bx, by) => { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = pts.length ? 1 : 0; k <= n; k++) { const u = n ? k / n : 0; pts.push(Math.round(ax + (bx - ax) * u), Math.round(ay + (by - ay) * u)); } };
    liga(x1, y1, x1 + b[0], y1 + b[1]); liga(x1 + b[0], y1 + b[1], x1 + b[2], y1 + b[3]);
    const n = pts.length / 2, ate = !v.manga ? 0 : v.longa ? n - 2 : 3, [s, d] = pele;
    for (let k = 0; k < n; k++) F.ret(k < ate ? v.manga[1] : d, pts[k * 2], pts[k * 2 + 1], G, G);
    for (let k = 0; k < n; k++) { const c = k < ate ? v.manga[frente ? 0 : 1] : frente ? s : d; F.ret(c, pts[k * 2] + 1, pts[k * 2 + 1], G - 1, G - 1); if (k >= n - 2) F.ponto(pts[k * 2], pts[k * 2 + 1], c); }
    const mx = pts[n * 2 - 2], my = pts[n * 2 - 1], M = x0 > 8 ? 0 : 2; maoDe[M] = mx + 1 + BX; maoDe[M + 1] = my + BY; const m = frente || e.fa ? s : d, pes = e.punho ? 4 : 3;
    /* Mão de desenho animado: três pontos de lado, cantos cortados, polegar de fora. Fechada, cresce um. */
    F.ret(m, mx - (pes > 3 ? 1 : 0), my, pes, 2); F.ret(m, mx, my - 1, pes - 1, 1); F.ret(m, mx, my + 2, 2, 1); if (e.punho) { F.ponto(mx, my + 1, d); F.ponto(mx + 1, my + 1, d); } else if (Math.abs(b[2] - b[0]) > 2) F.ponto(mx + (b[2] < b[0] ? 0 : 1), my - 2, m);
    F.fundir(0, frente || e.fa ? b[3] < 0 && Math.abs(pts[n * 2 - 2] - 8 - cx) < 6 ? 3 : 2 : 0);
  };

  // ----- pernas e pés
  const calcado = (x, y, frente) => {
    const [c, C, z] = v.sapato, k = frente ? c : C, s = pele[frente ? 0 : 1], tp = v.pes;
    if (tp === 3) { F.ret(s, x, y, 3, 1); F.ret(s, x, y + 1, 5, 1); }
    else if (tp === 2) { F.ret(s, x, y, 3, 1); F.ponto(x + 1, y, k); F.ret(k, x, y + 1, 4, 1); }
    else if (tp === 5) { F.ret(k, x, y, 4, 1); F.ret(k, x, y + 1, frente ? 7 : 5, 1); F.ponto(x + 3, y + 1, C); }
    else if (tp === 1) { F.ret(k, x, y - 1, 3, 1); F.ret(k, x, y, 5, 1); F.ret(C, x, y + 1, 5, 1); F.ret(frente ? z : C, x, y - 2, 3, 1); }
    else if (tp === 4) { F.ret(k, x, y - 1, 3, 1); F.ret(k, x, y, 5, 1); F.ponto(x, y + 1, tinta(FIXAS.g)); F.ponto(x + 4, y + 1, tinta(FIXAS.g)); }
    else { F.ret(k, x, y - 1, 3, 1); F.ret(k, x, y, 5, 1); F.ponto(x + 2, y - 1, frente ? z : C); F.ret(frente ? z : juntar(z, C, .5), x, y + 1, 5, 1); }
  };
  const perna = (col, [dx, dy], frente) => {
    const G = Z.l, x0 = Math.round(col + (frente ? bacia : -bacia) * .8 + (frente ? 3 - G : 0)), y0 = quadril + 2, x1 = x0 + dx, y1 = 29 + dy, cor = (u, i) => { const m = v.saia ? 0 : v.baixo.find(z => z[1] === (u < .6 ? 2 : 3) && z[0] === col + Math.min(2, i)); return m ? v.pBaixo[m[2]] : pele[frente ? 0 : 1]; };
    /* O joelho avança o tanto que a perna sobra quando o quadril desce. */
    const L = 2 + Z.p, d2 = (x1 - x0) ** 2 + (y1 - y0) ** 2, dobra = Math.min(3, Math.round(Math.sqrt(Math.max(0, L * L - d2)) * .6)), jx = (x0 + x1) / 2 + dobra, jy = (y0 + y1) / 2, trecho = (ax, ay, bx, by, u0, u1) => { const lx = Math.abs(bx - ax), ly = Math.abs(by - ay), n = Math.max(Math.ceil(lx), Math.ceil(ly), 1); for (let k = 0; k <= n; k++) { const x = Math.round(ax + (bx - ax) * k / n), yy = Math.round(ay + (by - ay) * k / n), u = u0 + (u1 - u0) * k / n; for (let i = 0; i < G; i++) { F.ponto(x + i, yy, cor(u, i)); if (lx > ly) F.ponto(x + i, yy - 1, cor(u, i)); } } };
    if (dobra) { trecho(x0, y0, jx, jy, 0, .5); trecho(jx, jy, x1, y1, .5, 1); } else trecho(x0, y0, x1, y1, 0, 1);
    calcado(x1, 30 + dy, frente); F.fundir(0, frente ? 1 : 0);
  };
  const pernas = () => {
    if (e.cruza) { const b = v.pBaixo, S = pele, L = v.saia ? S[0] : b.b, D = v.saia ? S[1] : b.B; F.ret(L, 2, quadril + 1, 12, 2); F.ret(D, 1, quadril + 2, 14, 1); F.ret(L, 5, quadril + 2, 6, 1); F.ret(D, 3, quadril + 3, 9, 1); F.ret(v.pes === 3 ? S[1] : v.sapato[1], 2, quadril + 3, 3, 1); F.ret(v.pes === 3 ? S[0] : v.sapato[0], 11, quadril + 3, 3, 1); F.fundir(1); }
    else { perna(4, q, false); perna(9, p, true); }
    const n = v.saia ? 9 : 1; for (const [x, k, l] of v.baixo) if (k <= n && !(v.saia && k === 3 && 'ds'.includes(l)) && !(e.cruza && k > 1)) largo(x, quadril + k, bacia, v.pBaixo[l], k > 1 ? Math.round(vento * k / 4 + (p[0] > 3 ? 1 : 0)) : 0); F.fundir(0, 1);
  };
  const tronco = () => {
    const liso = e.tras, tp = v.topo;
    for (let k = 0; k < alt; k++) { const m = Math.min(6, Math.floor(k * 7 / alt)), d = sobra(alt > 1 ? k / (alt - 1) : 0), dx = lado(k); for (const [x, yy, l] of tp) if (yy === m) largo(x, ombro + k, d, v.pTopo[liso && !'cCds'.includes(l) ? 'c' : l] ?? 0, dx); }
    F.fundir(0, 1);
  };

  // ----- cabeça e rosto
  const cara = { ...v.pCorpo, s:pele[0], d:pele[1] }, C = (cor, x, y, w, h) => { for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) F.ponto(x + k + vira(y + j), y + j + cy, cor); };
  const olhos = () => {
    const tp = v.olhos, o = e.pisca && (!X.o || X.o === 'meia' || X.o === 'salta') ? 'fecha' : X.o || 'abre', [lx, ly] = X.l || e.olhar || [0, 0], um = tp === 6, estreito = v.ro.n === 'Óculos', E = um ? [[8, 5]] : [[7, 3], [12, 2]];
    E.forEach(([x, w], n) => {
      const oo = o === 'pisque' ? n ? 'fecha' : 'abre' : o === 'abre' && tp === 4 ? 'arco' : o === 'abre' && tp === 3 ? 'meia' : o;
      if (oo === 'fecha') C(K_, x, 15, w, 1);
      else if (oo === 'arco') { C(K_, x, 15, 1, 1); C(K_, x + 1, 14, Math.max(1, w - 2), 1); C(K_, x + w - (w > 2 ? 1 : 0), 15, 1, 1); }
      else if (oo === 'calmo') { C(K_, x, 14, 1, 1); C(K_, x + 1, 15, Math.max(1, w - 2), 1); C(K_, x + w - (w > 2 ? 1 : 0), 14, 1, 1); }
      else if (oo === 'aperta') { const m = n ? 1 : 0; C(K_, x + m, 13, 1, 1); C(K_, x + 1 - m, 14, 1, 1); C(K_, x + m, 15, 1, 1); if (!n && w > 2) C(K_, x + 2, 14, 1, 1); }
      else if (oo === 'xis') { const a = n ? x - 1 : x; for (const [i, j] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) C(K_, a + i, 13 + j, 1, 1); }
      else if (oo === 'salta') { C(K_, x - 1, 11, w + 1, 1); C(W_, x - 1, 12, w + 1, 5); C(K_, x + (n ? 0 : 1), 14, 1, 2); }
      else if (oo === 'meia') { C(K_, x, 14, w, 1); C(W_, x, 15, w, 2); C(K_, x + (n ? 1 : w === 5 ? 2 : 1) , 15, n ? 1 : 2, 1); }
      else if (tp === 7) { C(K_, x - 1, 13, w + 1, 4); C(tinta('#6ff0ea'), x + (w > 2 ? 0 : 0) + lx, 14 + ly, 2, 2); }
      else if (tp === 8) { const a = tinta('#f2c84b'), m = n ? 12 : 8; C(a, m, 13, 1, 4); C(a, m - 1, 14, 3, 2); C(W_, m, 14, 1, 1); }
      else if (tp === 1) C(K_, n ? 12 + (lx < 0 ? -1 : 0) : 8 + lx, 14 + Math.min(0, ly), 1 + (n ? 0 : 0), 2 + (ly > 0 ? 1 : 0));
      else if (um) { C(W_, x, 12, 5, 5); C(K_, x + 2 + lx, 13 + ly, 2, 3); C(W_, x + 2 + lx, 13 + ly, 1, 1); }
      else {                                                 // branco redondo, pupila alta com um ponto de luz, pálpebra na cor da pele
        const cr = tp === 9, bravo = X.s === 'bravo' || tp === 2, y = bravo ? 14 : 12, px = Math.sign(lx), py = ly > 0 && !bravo ? 1 : 0, ph = bravo ? 2 : 3, b = bravo ? 14 : 13 + py;
        if (estreito) { C(W_, x, 13, w, 4); C(K_, x + (n ? lx > 0 ? 1 : 0 : cr ? 2 : 1), 14 + (bravo ? 0 : ly), 1, 2); }
        else if (n) { C(W_, 12, y, bravo ? 2 : 1, 1); C(W_, 12, y + 1, 2, 15 - y); C(W_, 12, 16, 1, 1); C(K_, 12 + (lx > 0 ? 1 : 0), b, 1, ph); }
        else { C(W_, bravo ? 7 : 8, y, bravo ? 4 : 2, 1); C(W_, 7, y + 1, 4, 15 - y); C(W_, 8, 16, 2, 1); const a = 8 + (cr ? 1 : px); C(K_, a, b, 2, ph); C(W_, a, b, 1, 1); }
        if (!estreito && !(bravo && tp !== 5)) { C(tp === 5 ? K_ : pele[1], n ? 12 : 8, y - 1, 2, 1); if (tp === 5) { C(K_, n ? 14 : 7, y, 1, 1); C(K_, n ? 14 : 10, y - (n ? 1 : 0), 1, 1); if (!n) C(K_, 6, y - 1, 1, 1); } }
      }
    });
  };
  const sobrancelha = () => {
    const s = X.s || (v.olhos === 2 && !X.o ? 'bravo' : ''); if (!s) return; const c = v.careca ? K_ : tom(v.cabelo[1], 2);
    if (s === 'bravo') { C(c, 6, 12, 2, 1); C(c, 8, 13, 3, 1); C(c, 12, 13, 1, 1); C(c, 13, 12, 1, 1); }
    else if (s === 'triste') { C(c, 6, 12, 2, 1); C(c, 8, 11, 2, 1); C(c, 12, 11, 1, 1); C(c, 13, 12, 1, 1); }
    else if (s === 'um') { C(c, 7, 11, 3, 1); C(c, 12, 12, 2, 1); } else { C(c, 7, 10, 2, 1); C(c, 12, 10, 2, 1); }
    F.fundir();
  };
  const boca = () => {
    const b = X.b, y = 18; if (b) switch (b) {
      case 'ri': C(K_, 8, y - 1, 6, 1); C(W_, 9, y - 1, 4, 1); C(GOELA, 9, y, 4, 1); C(LINGUA, 10, y, 2, 1); C(K_, 9, y + 1, 4, 1); return;
      case 'grito': C(K_, 8, y - 1, 6, 3); C(W_, 9, y - 1, 4, 1); C(GOELA, 9, y, 4, 1); return;
      case 'berra': C(K_, 9, y - 2, 4, 4); C(GOELA, 10, y - 1, 2, 2); C(LINGUA, 10, y, 2, 1); return;
      case 'dentes': C(K_, 8, y - 1, 6, 2); C(W_, 9, y - 1, 1, 1); C(W_, 11, y - 1, 1, 1); C(W_, 10, y, 1, 1); C(W_, 12, y, 1, 1); return;
      case 'oh': C(K_, 9, y - 1, 4, 3); C(GOELA, 10, y, 2, 1); return;
      case 'lingua': C(K_, 8, y - 1, 5, 1); C(LINGUA, 10, y, 2, 2); return;
      case 'treme': C(K_, 8, y, 1, 1); C(K_, 9, y - 1, 1, 1); C(K_, 10, y, 1, 1); C(K_, 11, y - 1, 1, 1); C(K_, 12, y, 1, 1); return;
      case 'sopro': C(K_, 11, y - 1, 2, 2); return;
      case 'bico': C(K_, 10, y, 2, 1); return;
      case 'fina': C(K_, 9, y, 3, 1); return;
      case 'leve': C(K_, 9, y, 3, 1); C(K_, 12, y - 1, 1, 1); return;
      case 'torta': C(K_, 8, y, 2, 1); C(K_, 10, y - 1, 3, 1); C(K_, 13, y, 1, 1); return;
      case 'canto': C(K_, 9, y, 3, 1); C(K_, 12, y - 1, 2, 1); return;
    }
    switch (v.boca) {
      case 0: C(K_, 8, y - 1, 1, 1); C(K_, 9, y, 3, 1); C(K_, 12, y - 1, 1, 1); break;
      case 1: C(K_, 9, y, 3, 1); break;
      case 2: C(K_, 8, y - 1, 5, 2); C(W_, 9, y - 1, 1, 1); C(W_, 11, y - 1, 1, 1); break;
      case 3: C(K_, 8, y - 1, 5, 1); C(LINGUA, 10, y - 1, 2, 2); break;
      case 4: C(tinta('#f28a2e'), 9, y - 2, 7, 1); C(tinta('#e5793a'), 9, y - 1, 6, 1); C(tinta('#b4531f'), 9, y, 5, 1); break;
      case 5: C(K_, 8, y - 1, 5, 1); C(W_, 8, y, 1, 1); C(W_, 12, y, 1, 1); break;
      case 6: C(K_, 8, y, 1, 1); C(K_, 9, y - 1, 3, 1); C(K_, 12, y, 1, 1); break;
      case 7: C(K_, 10, y - 1, 2, 2); break;
      case 8: C(tinta('#d8324a'), 9, y - 1, 3, 2); C(tinta('#8f1f33'), 9, y - 1, 3, 1); C(tinta('#d8324a'), 10, y - 1, 1, 1); break;
    }
  };
  const cabeca = () => {
    if (e.tras) {                                            // de costas: só cabelo e chapéu
      const h = v.careca ? v.pele : v.cabelo, H = { s:h[0], d:h[1] }; mapa(CABECA, 9, H, vira, cy); F.fundir(1, 1);
      if (!v.careca && !v.fechado) { for (const [x, k, l] of lerMapa(v.cab.f[1])) if ('hHlr'.includes(l) && v.cab.f[0] + k < 12) F.ponto(x + vira(v.cab.f[0] + k), v.cab.f[0] + k + cy, v.cabelo[l === 'H' ? 1 : 0]); F.fundir(1); }
      cabeloDeTras(1); return chapeu();
    }
    mapa(CABECA, 9, cara, vira, cy); F.fundir(0, 1);
    olhos(); if (!X.o || X.o !== 'salta') C(pele[1], 11, 15, 1, 1), C(pele[1], 11, 16, 2, 1); boca(); const q = X.f ? pele[1] : v.corado; if (X.c) { C(q, 4, 16, 3, 3); C(q, 12, 16, 2, 3); } else if (X.o !== 'salta') { C(q, 5, 17, 2, 1); C(q, 13, 17, 1, 1); } F.fundir();
    if (v.ro.f && !(X.o === 'salta' && !['Barba', 'Cavanhaque', 'Bigode'].includes(v.ro.n))) { mapa(v.ro.f[1], v.ro.f[0], v.pCabelo, vira, cy); F.fundir(0, ['Barba', 'Óculos', 'Escuros'].includes(v.ro.n) ? 1 : 0); }
    const y0 = v.cab.f[0], alto = y0 < 5; for (const [x, k, l] of lerMapa(v.cab.f[1])) { const y = y0 + k, c = v.pCabelo[l]; if (c && !(v.fechado && y < 11)) F.ponto(x + vira(y) + (alto && y < 8 ? Math.round(vento * (8 - y) / 7) : 0), y + cy, c); } F.fundir(l_(v.cab.n), 1);
    chapeu(); sobrancelha();
  };
  const l_ = n => n === 'Raspado' || n === 'Careca' ? 0 : 1;
  const chapeu = () => { if (!v.ch.f) return; const n = v.ch.n, mole = n === 'Gorro' || n === 'Bandana' || n === 'Bruxa' || n === 'Hélice'; mapa(v.ch.f[1], v.ch.f[0], v.pChapeu, y => vira(y) + (mole && y < 7 ? Math.round(vento * (7 - y) / 5) : 0), cy); F.fundir(1, 1); };

  // ----- monta de trás para a frente
  if (e.tras) { braco(2, e.a, false); braco(12, e.b, false); pernas(); tronco(); cabeca(); costas(); }
  else { costas(); cabeloDeTras(0); if (!e.fa) braco(2, e.a, false); pernas(); tronco(); cabeca(); if (e.fa) braco(2, e.a, false); braco(12, e.b, true); }

  if (e.osso) {                                              // raio-x do choque
    const P = F.px, preto = tinta('#17121d'); for (let i = 0; i < P.length; i++) if (P[i]) P[i] = preto;
    C(W_, 4, 10, 8, 1); C(W_, 3, 11, 10, 6); C(W_, 5, 17, 7, 2); C(preto, 6, 12, 2, 3); C(preto, 10, 12, 2, 3); C(preto, 8, 15, 1, 1); for (const x of [6, 8, 10]) C(preto, x, 18, 1, 1);
    F.ret(W_, 7, ombro + 1, 2, alt + 1); for (const k of [1, 3, 5]) F.ret(W_, 5, ombro + k, 6, 1); F.ret(W_, 5, quadril, 6, 1);
    for (const [x, b] of [[12, e.b], [2, e.a]]) for (let k = 0; k <= 8; k++) { const u = k / 4, [a0, a1, b0, b1] = b; F.ponto(Math.round(u < 1 ? x + a0 * u : x + a0 + (b0 - a0) * (u - 1)), Math.round(ombro + 1 + (u < 1 ? a1 * u : a1 + (b1 - a1) * (u - 1))), W_); }
    for (const [x, d] of [[5, q], [10, p]]) for (let k = 0; k < 5; k++) F.ponto(Math.round(x + d[0] * k / 4), quadril + 2 + k, W_); F.fundir();
  }
  F.contornar();
  if (e.branco) { const P = F.px, b = tinta('#fffaf0'); for (let i = 0; i < P.length; i++) if (P[i]) P[i] = b; }
  return F;
}

// ---------- miniaturas para a página
const recorte = novaTela(CW, CH);
/* Uma pose recortada em 32 x 40, para botões e listas. Com foco, mostra só a parte que importa, no dobro do tamanho:
   a cabeça para cabelo, chapéu e rosto; o tronco para a roupa; as pernas para calça e calçado. Assim dá para ver a diferença
   entre um olho e outro sem procurar num boneco inteiro. O recorte segue o corpo, então o alto e o baixo ficam enquadrados igual. */
function miniatura(av, pose = 'neutro', destino = novaTela(SW, SH), foco = '') {
  recorte.getContext('2d', { willReadFrequently:true }).putImageData(posar(vestir(av), POSES[pose]).imagem(), 0, 0);
  const g = destino.getContext('2d'); g.clearRect(0, 0, SW, SH); g.imageSmoothingEnabled = false;
  if (!foco) { g.drawImage(recorte, BX - 8, BY - 7, SW, SH, 0, 0, SW, SH); return destino; }
  const w = SW / 2, h = SH / 2, x = foco === 'tronco' || foco === 'pernas' ? BX : cabecaDe[0] - 8;
  const y = foco === 'chapeu' ? cabecaDe[1] - 16 : foco === 'cabeca' ? cabecaDe[1] - 13 : foco === 'rosto' ? cabecaDe[1] - 10 : foco === 'tronco' ? troncoDe[0] - 6 : BY + 33 - h;
  g.drawImage(recorte, x, Math.max(0, Math.min(CH - h, y)), w, h, 0, 0, SW, SH); return destino;
}
const sprite = (cod, pose = 'neutro') => cacheSprites.get(cod + pose) || guardar(cod + pose, miniatura(lerAvatar(cod), pose));

// ---------- mascotes
/* Partes que se mexem em cada mascote. h: cabeça [x mínimo, y máximo]; r: rabo [x máximo, y de, y até]; p: linha em que começam as pernas; mole: o corpo todo ondula. */
const MW = 20, MH = 19, MASC = [null,
  { h:[8, 7], r:[1, 3, 5], p:10 }, { h:[9, 6], r:[1, 3, 5], p:10 }, { h:[8, 7], p:10 }, { h:[4, 5], r:[6, 9, 12], p:10 }, { h:[8, 6], r:[3, 4, 7], p:11 }, { mole:1, olho:7 },
  { h:[7, 6], r:[1, 6, 9], p:12 }, { p:11 }, { peixe:1 }, { h:[12, 8], p:11 }, { mole:2, olho:4 }, { p:12, olho:3, duro:1 },
  { p:12, olho:5 }, { p:12, olho:6 }, { h:[12, 8], p:10 }, { h:[9, 6], r:[1, 2, 6], p:10 }, { h:[9, 5], r:[1, 5, 7], p:10 }];
/* quadro: 0 parado, 1 respira, 2 abana, 3 pisca, 4 no ar, 5 encolhe, 6 e 7 correm */
const mesa = new Prancha(MW, MH, 2, 5);
function posarMascote(i, k) {
  const m = lerMapa(MASCOTES[i].f), [a, b, c] = MASCOTES[i].p, pal = paleta({ ...FIXAS, a, b, c }), o = MASC[i], F = mesa; F.limpar();
  for (const [x, y, l] of m) {
    let dx = 0, dy = 0, cor = pal[l]; if (!cor) continue; const cabeca = o.h && x >= o.h[0] && y <= o.h[1], rabo = o.r && x <= o.r[0] && y >= o.r[1] && y <= o.r[2], perna = o.p && y >= o.p;
    if (l === 'k' && !o.peixe && (k === 3 || k === 5) && !perna && y <= (o.olho ?? 99)) cor = pal.b;
    if (cabeca) dy = k === 1 ? 1 : k === 4 ? -1 : k === 5 ? 2 : k === 7 ? 1 : 0;
    if (rabo) { if (k === 2 || k === 4) { dy = -1; dx = x === 0 ? 1 : 0; } else if (k === 5) dy = 2; }
    if (!o.h && !o.mole && !o.peixe && !perna) dy = k === 1 || k === 6 ? 1 : k === 5 ? 1 : 0;
    if (perna && k > 5) { const par = (x / 3 | 0) & 1; dx = (par ^ (k & 1)) ? 1 : -1; if (y > o.p && (par ^ (k & 1))) dy = -1; }
    if (!o.duro) { if (perna && k === 5 && y === o.p) continue; if (!perna && k === 5 && o.p) dy += 1; }
    if (o.mole === 1) {                                      // geleia: achata e estica por linhas, sem abrir buraco
      const s = [0, -1, 0, 0, 2, -3, -2, 1][k]; for (let q = 3 - s; q < 13; q++) if (12 - Math.floor((12 - q) * 10 / (10 + s)) === y) { F.ponto(x, q, cor); if (s < 0 && y > 7) F.ponto(x + (x < 8 ? -1 : 1), q, cor); } continue;
    }
    if (o.mole === 2 && y > 8) dx = Math.round(Math.sin(y * 1.2 + k * 1.9)); if (o.peixe && 'abk'.includes(l) && y > 4 && y < 10) dx = [0, 1, 0, -1, 1, -1, 1, -1][k];
    F.ponto(x + dx, y + dy, cor); if (cabeca && dy < 0 && y === o.h[1]) F.ponto(x, y, cor);
  }
  if (o.peixe) { for (const [x, y, l] of m) if ('abk'.includes(l) && !F.cam[(y + F.oy) * F.w + x + F.ox]) F.ponto(x, y, pal.c); }
  F.fundir(1); F.contornar(); return F;
}
function spriteMascote(i) {
  if (!MASCOTES[i].f) return null; const k = 'm' + i, tem = cacheSprites.get(k); if (tem) return tem;
  const cv = novaTela(MW, MH); cv.getContext('2d').putImageData(posarMascote(i, 0).imagem(), 0, 0); return guardar(k, cv);
}
/* A tecla que representa cada som de teclado, vista de cima. */
const TECLA_A = ['.###.', '#...#', '#...#', '#####', '#...#', '#...#'];
function iconeTecla(i) {
  const c = novaTela(SW, SH), g = c.getContext('2d'), [a, b, l, t] = TECLADOS[i].p;
  ret(g, '#1a1424', 5, 9, 22, 24); ret(g, '#1a1424', 4, 10, 24, 22); ret(g, b, 5, 10, 22, 22); ret(g, a, 7, 10, 18, 17); ret(g, l, 7, 10, 18, 2); ret(g, l, 7, 10, 1, 17); ret(g, b, 5, 31, 22, 1);
  TECLA_A.forEach((s, y) => [...s].forEach((p, x) => p === '#' && ret(g, t, 13 + x, 15 + y, 1, 1))); return c;
}
