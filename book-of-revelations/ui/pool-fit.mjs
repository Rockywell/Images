// Keep header layout independent of which label mode is already on screen.
export function fitPools({available,art=0,title=0,picker=0,headGap=12,iconRow,namedRow,rowWidth,touch}){
 const header=(pickerWidth)=>{
  const tracks=[art,title,iconRow,pickerWidth].filter(n=>n>0);
  return tracks.reduce((sum,n)=>sum+n,0)+headGap*Math.max(0,tracks.length-1)<=available;
 };
 const inline=available>0&&header(0);
 return {inline,pickerInline:inline&&picker>0&&header(picker),names:!inline&&touch&&rowWidth>0&&namedRow<=rowWidth};
}
