from PIL import Image,ImageDraw,ImageFont
import json,subprocess,textwrap
from pathlib import Path
# Optional maintainer tool: Python + Pillow, ffmpeg and DejaVu Sans fonts.
# Pre-rendered media is committed; normal npm builds do not need these tools.
root=Path(__file__).resolve().parents[1]; out=root/'public/learn/sql/videos';out.mkdir(parents=True,exist_ok=True)
import tempfile,atexit,shutil
scratch=Path(tempfile.mkdtemp(prefix='sukoaa-sql-video-'));atexit.register(lambda:shutil.rmtree(scratch,ignore_errors=True))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def ft(size,b=False):return ImageFont.truetype(bold if b else font,size)
def wrap(draw,text,y,size=27,width=620,b=False,fill='#eaf5ee'):
 f=ft(size,b);words=text.split();line='';lines=[]
 for word in words:
  trial=(line+' '+word).strip()
  if draw.textlength(trial,font=f)>width and line:lines.append(line);line=word
  else:line=trial
 if line:lines.append(line)
 for line in lines:draw.text((50,y),line,font=f,fill=fill);y+=size*1.48
 return y
p=json.loads((root/'lib/sql-course/course.json').read_text());manifest=[]
for lesson in p['lessons']:
 for part in lesson['parts']:
  if 'video' not in part:continue
  ident=part['video'];folder=scratch/ident;folder.mkdir(exist_ok=True)
  captions=['WEBVTT','']
  for i,frame in enumerate(part['frames']):
   im=Image.new('RGB',(720,960),'#153c2e');d=ImageDraw.Draw(im)
   d.text((50,36),'SUKOAA  /  SQL & POSTGRESQL',font=ft(21,True),fill='#a7d5b8')
   y=wrap(d,part['title'],100,36,b=True)
   d.rounded_rectangle((40,230,680,860),18,fill='#f3f8f5')
   d.text((64,254),f'STEP {i+1} OF 4',font=ft(20,True),fill='#35654c')
   # frame title and detail on a separate white panel
   def paneltext(txt,y,size,b=False):
    words=txt.split();line='';lines=[];f=ft(size,b)
    for w in words:
     v=(line+' '+w).strip()
     if d.textlength(v,font=f)>580 and line:lines.append(line);line=w
     else:line=v
    if line:lines.append(line)
    for t in lines:d.text((64,y),t,font=f,fill='#173d2c');y+=size*1.45
    return y
   y=paneltext(frame['title'],300,30,True)+12;y=paneltext(frame['detail'],y,25)+26
   cols=frame['columns'];rows=frame['rows'];n=len(cols);cell=580/n
   # fitted actual data table, only concise readable columns used in videos
   headerh=56
   d.rounded_rectangle((60,y,660,y+headerh),7,fill='#dcece2')
   def celltxt(txt,x,yy,maxw,sz=19):
    value='NULL' if txt is None else str(txt);f=ft(sz)
    while d.textlength(value,font=f)>maxw and sz>13:sz-=1;f=ft(sz)
    if d.textlength(value,font=f)>maxw:
     while d.textlength(value+'…',font=f)>maxw and len(value)>1:value=value[:-1]
     value+='…'
    d.text((x,yy),value,font=f,fill='#173d2c')
   for j,c in enumerate(cols):celltxt(c,70+j*cell,y+14,cell-16)
   y+=headerh
   for ri,row in enumerate(rows[:5]):
    if ri in frame['active']:d.rectangle((60,y,660,y+47),fill='#c1e3ce')
    for j,v in enumerate(row):celltxt(v,70+j*cell,y+12,cell-16)
    y+=48
   d.text((50,894),'Predict. Play. Run the query yourself.',font=ft(23),fill='#d6ebde')
   d.rectangle((50,940,670,946),fill='#3d6651');d.rectangle((50,940,50+620*(i+1)/4,946),fill='#c9dda3')
   im.save(folder/f'{i}.png');
   if i==0:im.save(out/(ident+'.jpg'),quality=88)
   def stamp(seconds):return f'00:{seconds//60:02d}:{seconds%60:02d}.000'
   captions += [f'{stamp(i*7)} --> {stamp((i+1)*7)}',frame['title']+'. '+frame['detail'],'']
  (out/(ident+'.vtt')).write_text('\n'.join(captions))
  # Gentle scene fade; no flashing or automatic playback on the website.
  cmd=['ffmpeg','-y','-loglevel','error','-framerate','1/7','-i',str(folder/'%d.png'),'-t','28','-vf','fps=12,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','25','-movflags','+faststart',str(out/(ident+'.mp4'))]
  subprocess.run(cmd,check=True);manifest.append(dict(id=ident,title=part['title'],duration=28,captioned=True,bytes=(out/(ident+'.mp4')).stat().st_size));print(ident,manifest[-1]['bytes'],flush=True)
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
