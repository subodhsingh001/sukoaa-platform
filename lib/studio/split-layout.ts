export function clampShare(value:number,min=25,max=75,fallback=55){
 return Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
}
export function pointerShare(cursor:number,start:number,extent:number,min=25,max=75){
 return extent>0?clampShare(100*(cursor-start)/extent,min,max):undefined;
}
export function keyboardShare(key:string,value:number,min=25,max=75){
 if(key==='Home')return min;
 if(key==='End')return max;
 if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(key))return clampShare(value+(['ArrowLeft','ArrowUp'].includes(key)?-2:2),min,max);
 return undefined;
}
