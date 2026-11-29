type Rect={left:number;right:number;top:number;bottom:number};
export function dropdownPosition(anchor:Rect,contentHeight:number,viewport:{width:number;height:number;top?:number;left?:number}){
 const gutter=12,gap=8,leftEdge=viewport.left||0,topEdge=viewport.top||0;
 const width=Math.max(0,Math.min(360,viewport.width-2*gutter));
 const bottom=topEdge+viewport.height-gutter;
 const below=Math.max(0,bottom-anchor.bottom-gap),above=Math.max(0,anchor.top-gap-topEdge-gutter);
 const up=below<180&&above>below;
 const maxHeight=Math.max(0,Math.min(640,up?above:below));
 const height=Math.min(contentHeight,maxHeight);
 return {left:Math.max(leftEdge+gutter,Math.min(anchor.right-width,leftEdge+viewport.width-gutter-width)),top:up?Math.max(topEdge+gutter,anchor.top-gap-height):Math.max(topEdge+gutter,anchor.bottom+gap),width,maxHeight};
}
