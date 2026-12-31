# How loud a recording is, moment by moment: ten digits (0-9) a second, for data-levels on Home.
# Run: python3 tools/levels.py audio/song.mp3   (needs ffmpeg and numpy)
import subprocess,sys,numpy as np
def levels(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4')
    n=800; x=x[:len(x)//n*n].reshape(-1,n); r=np.sqrt((x**2).mean(1)); lo,hi=np.percentile(r,3),np.percentile(r,97)
    return ''.join(str(int(v)) for v in np.clip((r-lo)/(hi-lo+1e-9),0,1)*9+.5)
if __name__=='__main__': print(levels(sys.argv[1]))
