#!/usr/bin/env python3
"""Export all lessons to Markdown and optionally a standalone HTML handbook.

python3 scripts/system-design/export-guide.py
python3 scripts/system-design/export-guide.py --output /tmp/sd-offline [--no-media]
The portable handbook includes written traces. Interactive controls remain on site.
"""
from pathlib import Path
import argparse, html, json, shutil
ROOT=Path(__file__).resolve().parents[2]
DATA=ROOT/'lib/system-design'; OUT=ROOT/'public/learn/system-design'
load=lambda name:json.loads((DATA/name).read_text())
modules=load('curriculum.json')
by_id={l['id']:l for l in load('lessons.json')+load('extended-lessons.json')}
lessons=[dict(by_id[id],group=m['title']) for m in modules for id in m['ids']]
teaching=load('teaching.json')|load('extended-teaching.json'); media=load('media.json'); cases=load('case-studies.json')
summaries=[dict(id=l['id'],title=l['title'],group=l['group'],simple=l['simple'],index=i,isCase=l['id'] in cases,hasVideo=l['id'] in media) for i,l in enumerate(lessons)]
(DATA/'summaries.json').write_text(json.dumps(summaries,ensure_ascii=False,indent=2)+'\n')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',type=Path)
parser.add_argument('--no-media',action='store_true')
args=parser.parse_args()
intro=['# Sukoaa: understand system design',f'{len(lessons)} lessons in {len(modules)} modules, including {len(cases)} complete design case studies.',f'{len(media)} existing lessons have prerecorded narrated videos, captions and transcripts. Every lesson has an interactive six-step walkthrough on the website. The 38 additions use written teaching and interactive diagrams, not new MP4 recordings.','All scenarios and scale figures are fictional teaching assumptions. Cases are original exercises, not claims about a company’s internal architecture. Code is an instructional sketch unless setup and execution are explicitly provided.','## How to learn','Begin with the first module. Plan 20–35 minutes per concept and 45–90 minutes per case including an independent attempt. Explain the idea aloud, predict the next step, work the calculation, try the exercise, then compare the reference. Study time is separate from video duration. Completion and rubrics are self-assessment.','## Before starting','Basic programming is enough to begin. Before database-heavy cases, practise SELECT, keys, transactions and conditional updates. Learn request/response, latency versus throughput, and synchronous versus asynchronous work. Follow each case’s prerequisite links.','## Core vocabulary','Invariant: a rule that must stay true. Source of truth: the authority for a fact. Idempotency: one intended logical effect across repeated commands under a defined identity contract. Projection: a derived read view. Backpressure: bounding work when a dependency cannot keep up. Reconciliation: checking durable or external records to resolve uncertainty. RPO limits recovery data loss; RTO limits restoration time. SLI is a measured indicator and SLO its target over a stated window.','## Learning sequence']
for m in modules:intro+=['### '+m['title'],*['- '+by_id[id]['title'] for id in m['ids']]]
def table(headers,rows):
 esc=lambda x:str(x).replace('|','\\|').replace('\n',' ')
 return ['| '+' | '.join(headers)+' |','| '+' | '.join(['---']*len(headers))+' |',*['| '+' | '.join(map(esc,r))+' |' for r in rows]]
def section(l,i):
 t=teaching[l['id']]
 out=[f'## {i+1}. {l["title"]}',l['group'],l['simple'],'### Before you start',t['prerequisites'],'### Goals',*['- '+g for g in t['goals']],'### Everyday picture',l['analogy'],'### Why this matters',l['why']]
 if l['id'] in cases:
  g=cases[l['id']]
  for n,s in enumerate(g['stages']):
   out+=['### '+s['title'],*s['paragraphs'],*['- '+b for b in s['bullets']]]
   if n==2:
    out+=table(['Method','Path','Contract'],[(a['method'],a['path'],a['contract']) for a in g['apis']])
    out+=table(['Entity','Fields','Invariant'],[(a['entity'],a['fields'],a['rule']) for a in g['models']])
   if n==3:out+=table(['Decision','Tempting shortcut','Defended approach'],[(a['question'],a['temptation'],a['choice']) for a in g['decisions']])
 out+=['### Engineering model',*l['engineering'],'### Worked estimate',*l['worked'].values(),'### Instructional sketch','```text\n'+l['implementation']['code']+'\n```',l['implementation']['explanation'],'### Six-step walkthrough']
 for n,s in enumerate(l['flow']['steps']):out+=[f'**{n+1}. {s["title"]}**',s['detail'],'Check: '+s['metric']]
 out+=['### Predict before checking',t['prediction']['question'],'Reference: '+t['prediction']['answer'],'### Misconception',t['misconception']['claim'],'Correction: '+t['misconception']['correction'],'### Practical task',t['lab']['title'],*['- '+x for x in t['lab']['steps']],'Expected: '+t['lab']['expected'],'### Common mistakes',*['- '+p for p in l['pitfalls']],'### Exercise',l['exercise']['prompt'],*['Hint: '+h for h in l['exercise']['hints']],'Solution: '+l['exercise']['solution'],'### Interview questions']
 for q in l['interview']:out+=['**'+q['question']+'**',q['answer'],'Follow-up: '+q['followUp']]
 out+=['### Practice depth',*['**'+k.title()+':** '+v for k,v in t['interviewLevels'].items()],'### Knowledge check',l['quiz']['question'],*[f'{n+1}. {v}' for n,v in enumerate(l['quiz']['options'])],f'Answer: {l["quiz"]["correct"]+1}. '+l['quiz']['explanation']]
 if l['id'] in media:
  out+=['### Prerecorded video transcript']
  for c in media[l['id']]['chapters']:out+=['**'+c['title']+'**',c['text']]
 out+=['### Official references',*['- ['+r['title']+']('+r['url']+')' for r in l['references']]]
 return out
parts=[section(l,i) for i,l in enumerate(lessons)]
OUT.mkdir(parents=True,exist_ok=True)
def markdown(lines):
 return ''.join((('\n' if i and line.startswith('|') and lines[i-1].startswith('|') else '\n\n') if i else '')+line for i,line in enumerate(lines))+'\n'
(OUT/'course-guide.md').write_text(markdown(intro+[s for part in parts for s in part]))
worksheet=['# System-design practice worksheet','Try each prompt before reading the worked design. All scale figures are fictional.','## Reusable design record','1. Users, actions and non-goals.','2. Invariant and authoritative owner.','3. Traffic, peak, bytes and retention with units.','4. APIs, keys, states and one complete normal path.','5. Duplicate, timeout, crash, restore and permission-loss paths.','6. Two options, chosen compromise, metrics and validation.','## Mock-interview rubric','Score scope, estimates, data model, request path, failure and trade-offs: 0 absent, 1 stated, 2 justified. Maximum 12. This is a revision tool, not a hiring prediction.','## Case prompts']
for l in lessons:
 if l['id'] in cases:worksheet+=['### '+l['title'],cases[l['id']]['invariant'],'Failure drill: '+l['exercise']['prompt'],'Your assumptions:','Your estimates and model:','Your failure response:','Evidence and next improvement:']
(OUT/'design-worksheet.md').write_text('\n\n'.join(worksheet)+'\n')
if args.output:
 dest=args.output;dest.mkdir(parents=True,exist_ok=True);e=html.escape
 css='body{font:17px/1.8 system-ui;color:#1c3040;max-width:960px;margin:24px auto;padding:20px}h1,h2,h3{line-height:1.3}a{color:#075e60}pre{overflow:auto;background:#102c3a;color:white;padding:18px}video{width:100%}table{border-collapse:collapse;min-width:590px}td,th{border:1px solid #cbdce3;padding:10px;text-align:left;vertical-align:top}.table{overflow:auto}code{overflow-wrap:anywhere}'
 def render(lines):
  out=[];in_table=False
  for line in lines:
   if line.startswith('|'):
    if set(line.replace('|','').replace(' ',''))=={'-'}:continue
    cells=line.strip('| ').split(' | ')
    if not in_table:out.append('<div class="table"><table>');in_table=True
    out.append('<tr>'+''.join('<td>'+e(c.replace('\\|','|'))+'</td>' for c in cells)+'</tr>');continue
   if in_table:out.append('</table></div>');in_table=False
   if line.startswith('```'):out.append('<pre><code>'+e(line.split('\n',1)[1].rsplit('\n',1)[0])+'</code></pre>')
   elif line.startswith('#'):
    n=len(line)-len(line.lstrip('#'));out.append(f'<h{n}>'+e(line[n:].strip())+f'</h{n}>')
   else:out.append('<p>'+e(line)+'</p>')
  if in_table:out.append('</table></div>')
  return '\n'.join(out)
 def page(title,body):return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+'</title><style>'+css+'</style></head><body>'+body+'</body></html>'
 for l,part in zip(lessons,parts):
  body='<a href="index.html">All lessons</a><h1>'+e(l['title'])+'</h1>'
  if l['id'] in media and not args.no_media:
   clip=media[l['id']];(dest/'videos').mkdir(exist_ok=True)
   for ext in ['mp4','jpg','m4a','vtt','en.vtt']:shutil.copy2(OUT/(l['id']+'.'+ext),dest/'videos'/(l['id']+'.'+ext))
   body+='<video controls playsinline preload="none" poster="videos/'+l['id']+'.jpg"><source src="videos/'+l['id']+'.mp4" type="video/mp4"><track kind="captions" src="videos/'+e(clip.get('captionsFile',l['id']+'.vtt'))+'" srclang="en" label="English" default></video>'
  body+=render(part[1:]);(dest/(l['id']+'.html')).write_text(page(l['title'],body))
 index='<h1>Sukoaa system design</h1><p>63 lessons and 13 complete case studies. The portable handbook includes written traces; use the website for interactive diagrams and saved notes.</p><ol>'+''.join('<li><a href="'+l['id']+'.html">'+e(l['title'])+'</a></li>' for l in lessons)+'</ol>'
 (dest/'index.html').write_text(page('Sukoaa system design',index))
 for name in ['course-guide.md','design-worksheet.md']:shutil.copy2(OUT/name,dest/name)
print(f'Exported {len(lessons)} lessons, {len(cases)} cases and {len(media)} recorded-video transcripts.')
