/** A small lexical scan for Enter handling, not a Python parser or formatter. */
function context(source:string){
 let quote='',triple=false,comment=false,line='',logical='',lineIndent='',atLineStart=true;
 const brackets:{close:string;indent:string}[]=[];
 for(let i=0;i<source.length;i++){
  const c=source[i];
  if(c==='\n'){
   comment=false;line='';lineIndent='';atLineStart=true;
   if(!quote&&!brackets.length&&!/\\\s*$/.test(logical))logical='';
   continue;
  }
  if(atLineStart&&/[ \t]/.test(c)){lineIndent+=c;line+=c;continue;}
  atLineStart=false;
  if(comment)continue;
  if(quote){
   if(c==='\\'){i++;continue;}
   if(c===quote&&(!triple||source.slice(i,i+3)===quote.repeat(3))){if(triple)i+=2;quote='';triple=false;}
   continue;
  }
  if(c==='#'){comment=true;continue;}
  if(c==='"'||c==="'"){quote=c;triple=source.slice(i,i+3)===c.repeat(3);if(triple)i+=2;line+='s';logical+='s';continue;}
  if('([{'.includes(c))brackets.push({close:({'(':')','[':']','{':'}'} as Record<string,string>)[c],indent:lineIndent});
  else if(brackets.at(-1)?.close===c)brackets.pop();
  line+=c;logical+=c;
 }
 return {quote,line,logical,brackets};
}
export function pythonEnterEdit(source:string,start:number,end:number){
 const before=source.slice(0,start),after=source.slice(end),row=before.slice(before.lastIndexOf('\n')+1);
 // Preserve an existing tab prefix; rewriting pasted tabs can change Python's
 // block structure. New indentation levels always add four spaces.
 const indent=row.match(/^[ \t]*/)?.[0]||'';
 const state=context(before);let nextIndent=indent,tail='';
 if(!state.quote){
  const open=state.brackets.at(-1);
  if(open){nextIndent=open.indent+'    ';if(after.trimStart().startsWith(open.close)&&/[([{]\s*$/.test(state.line))tail='\n'+open.indent;}
  else if(/^\s*(?:(?:async\s+)?(?:def|for|with)\b|class\b|if\b|elif\b|else\b|while\b|try\b|except\b|finally\b|match\b|case\b)[\s\S]*:\s*$/.test(state.logical))nextIndent=indent+'    ';
  else if(/^\s*(?:return|raise|break|continue|pass)\b/.test(state.line))nextIndent=indent.endsWith('\t')?indent.slice(0,-1):indent.slice(0,Math.max(0,indent.length-4));
 }
 return {source:before+'\n'+nextIndent+tail+after,start:start+1+nextIndent.length,end:start+1+nextIndent.length};
}
