# Uso: python3 teclas.py 48k teclas.txt  (precisa do ffmpeg, do numpy e de uma cópia do Escritor; SONS diz onde está a pasta sons/ dele)
# Junta as gravações de cada switch numa tira só: q, a, z, Enter, Apagar. Cada batida começa num múltiplo de 0,12 s.
import os,subprocess,numpy as np,base64,json,sys
SR=32000;V=int(.12*SR);S=os.environ.get('SONS','escritor/sons')+'/'
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).copy()
out={};kb=sys.argv[1] if len(sys.argv)>1 else '48k'
for sw in 'vermelho amarelo marrom azul preto turquesa roxo creamy'.split():
    nomes=['GENERIC_R1','GENERIC_R2','GENERIC_R3']+(['GENERIC_R0','GENERIC_R4'] if sw=='azul' else ['ENTER','BACKSPACE'])
    tira=np.zeros(V*5+SR//50,dtype=np.float32);info=[]
    for i,n in enumerate(nomes):
        x=le(S+sw+'/'+n+'.mp3');p=np.abs(x).max();a=max(0,int(np.argmax(np.abs(x)>p*.12))-int(.0015*SR));x=x[a:]
        e=np.sqrt(np.convolve(x**2,np.ones(160)/160,'same'));fim=len(x)-np.argmax(e[::-1]>e.max()*.02)
        x=x[:V-int(.018*SR)];r=np.sqrt(np.convolve(x**2,np.ones(SR*30//1000)/(SR*30//1000),'same')).max();x=x*min((.15 if i<3 else .175)/r,.92/np.abs(x).max());q=int(.03*SR);x[-q:]*=np.linspace(1,0,q)**2;tira[i*V:i*V+len(x)]=x;info.append(round(fim/SR*1000))
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',kb,'-write_xing','0','-id3v2_version','0','-map_metadata','-1','-f','mp3','-'],input=tira.tobytes(),capture_output=True,check=True).stdout
    out[sw]=base64.b64encode(r).decode();d=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-'],input=r,capture_output=True).stdout,dtype=np.float32);c=np.correlate(d,tira[:V],'valid');o=int(np.argmax(np.abs(c)));d=np.pad(d[o:],(0,len(tira)))[:len(tira)];e=lambda x:20*np.log10(np.abs(np.array([np.fft.rfft(x[j:j+512]*np.hanning(512)) for j in range(0,len(x)-512,256)]))+1e-2);m=e(tira)>-10;print(sw,len(r),'atraso ms',round(o/SR*1000,1),'desvio espectral dB',round(float(np.abs(e(tira)-e(d))[m].mean()),2),'pico',round(float(np.abs(d).max()),2))
print('total base64',sum(map(len,out.values())))
open(sys.argv[2] if len(sys.argv)>2 else 'teclas.txt','w').write('\n'.join(out.values())+'\n')
