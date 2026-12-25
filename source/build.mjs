/* Monta o index.html único: node source/build.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync } from 'node:zlib';
const D = dirname(fileURLToPath(import.meta.url)), ler = f => readFileSync(join(D, f), 'utf8');
const fonte = readFileSync(join(D, 'j10.woff2')).toString('base64');
const codigo = ['const PALAVRAS = ' + ler('palavras.json').trim() + ', PISTAS = ' + JSON.stringify(ler('pistas.txt').trim()) + ';', ...['regras.js', 'tabuleiros.js', 'sprites.js', 'corpo.js', 'progresso.js', 'arena.js', 'efeitos.js', 'titulo.js', 'som.js', 'sala.js', 'turnos.js', 'numeros.js', 'jogo.js'].map(ler)].join('\n').replace(/[^\x00-\xff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));   // só Latin-1: o navegador guarda o código em um byte por letra
const html = ler('pagina.html').replace('/*{{estilo}}*/', () => ler('estilo.css').replace('{{fonte}}', () => fonte)).replace('/*{{codigo}}*/', () => codigo).replace('/*{{teclas}}*/', () => ler('teclas.txt').trim()).replace('/*{{sons}}*/', () => ler('sons.txt').trim());
writeFileSync(join(D, '..', 'index.html'), html);
const kb = n => (n / 1024).toFixed(1) + ' KB';
console.log('index.html', kb(Buffer.byteLength(html)), '| gzip', kb(gzipSync(html, { level: 9 }).length), '| brotli', kb(brotliCompressSync(html).length));
