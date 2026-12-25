# Uso: python3 sons.py <pasta das gravações> [saida: ../sons.txt] [kbps: 48k]   (precisa do ffmpeg e do numpy)
# Junta as gravações dos mascotes, golpes e comemorações numa tira MP3 só, como teclas.py faz com os teclados.
# Cada som começa no primeiro instante audível, vai até 'max' segundos, some aos poucos no fim e é nivelado pelo
# trecho mais forte, para nenhum estourar nem sumir perto dos outros. Entre um e outro ficam 60 ms de silêncio.
# A pasta tem um <id>.mp3 por som: a prévia de cada página do Freesound (freesound.org/s/<id>/), todas CC0.
# A primeira linha da saída é o índice {nome: [início, duração]} em segundos; a segunda, a tira em base64.
import os, sys, json, base64, subprocess, numpy as np
SR = 32000
# nome, id no Freesound, duração máxima (s), começo a pular (s), alvo de volume (dB do trecho mais forte)
SONS = [
    # mascotes, na ordem de MASCOTES
    ('cachorro', 277058, .4, 0, -13), ('gato', 412017, .9, 0, -15), ('capivara', 435748, .55, 0, -15), ('arara', 879960, .6, 0, -15),
    ('galinha', 316920, 1.0, 0, -15), ('geleia', 442772, .45, 0, -14), ('pato', 242664, .5, 0, -14), ('livro', 454707, .5, 0, -15),
    ('peixe', 840042, .7, 0, -16), ('tatu', 528939, .7, 0, -14), ('fantasma', 329519, 1.15, 0, -17), ('taca', 452379, .9, 0, -17),
    ('sapo', 536759, .45, 0, -14), ('coruja', 164652, 1.1, 0, -15), ('jabuti', 871251, .3, 0, -14), ('onca', 571287, 1.3, 0, -15), ('dragao', 85568, 1.35, 0, -15),
    # golpes: arremesso e pancada
    ('zunido', 9509, .2, 0, -16), ('madeira', 620026, .7, 0, -14), ('esguicho', 737235, .45, 0, -15), ('respingo', 495118, .45, 0, -13),
    ('brilho', 511485, .65, 0, -17), ('sino', 127149, .9, 0, -16), ('choque', 136542, .7, 0, -16), ('trovao', 545748, .4, 0, -12),
    ('beijo', 179303, .45, 0, -14), ('estouro', 202230, .25, 0, -12), ('bigorna', 270588, .85, 0, -13), ('torta', 445118, .7, 0, -13),
    ('tapa', 532140, .45, 0, -13), ('livrada', 319809, .35, 0, -12), ('salto', 585257, .35, 0, -16),
    # comemorações
    ('cama', 540276, .65, 0, -15), ('giro', 445963, .5, 0, -16), ('chocalho', 368607, .3, 0, -17), ('palma', 147597, .3, 0, -14), ('pandeiro', 219267, .3, 0, -16),
    ('pouso', 364690, .45, 0, -13), ('tenis', 187343, .3, 0, -17), ('apito', 497092, 1.15, 0, -16),
]
def le(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32).copy()
def janela(x, ms): n = max(1, int(ms / 1000 * SR)); return np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same'))
pasta = sys.argv[1]; saida = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'sons.txt'); kb = sys.argv[3] if len(sys.argv) > 3 else '48k'
GAP = int(.06 * SR); partes, indice, pos = [], {}, 0
for nome, i, mx, pula, alvo in SONS:
    x = le(os.path.join(pasta, f'{i}.mp3'))[int(pula * SR):]
    p = np.abs(x).max(); a = max(0, int(np.argmax(np.abs(x) > p * .1)) - int(.003 * SR)); x = x[a:a + int(mx * SR)]
    forte = janela(x, 50).max(); x = x * (10 ** (alvo / 20) / max(forte, 1e-6)); pico = np.abs(x).max()
    if pico > .95: x = np.tanh(x / pico * 1.6) / np.tanh(1.6) * .95     # o pico que passaria arredonda em vez de rachar
    q = min(len(x) // 3, int(.06 * SR)); x[-q:] *= np.linspace(1, 0, q) ** 2; x[:int(.002 * SR)] *= np.linspace(0, 1, int(.002 * SR))
    indice[nome] = [round(pos / SR, 4), round(len(x) / SR, 4)]; partes += [x, np.zeros(GAP, np.float32)]; pos += len(x) + GAP
tira = np.concatenate(partes).astype(np.float32)
mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', kb, '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=tira.tobytes(), capture_output=True, check=True).stdout
d = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-'], input=mp3, capture_output=True).stdout, dtype=np.float32)
atraso = int(np.argmax(np.abs(d) > np.abs(tira).max() * .1)) - int(np.argmax(np.abs(tira) > np.abs(tira).max() * .1))
print(f'{len(SONS)} sons, {len(tira) / SR:.1f} s, mp3 {len(mp3) // 1024} KB, base64 {len(mp3) * 4 // 3 // 1024} KB, atraso do codificador {atraso / SR * 1000:.1f} ms, pico {np.abs(d).max():.2f}')
open(saida, 'w').write(json.dumps(indice, separators=(',', ':')) + '\n' + base64.b64encode(mp3).decode() + '\n')
