type Value = number | null;
type Point = {x:number, y:number};
const width=710, height=418;

export function drawTerrain(canvas:HTMLCanvasElement, values:Value[][]) {
  const c=canvas.getContext('2d')!;
  c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  c.clearRect(0,0,width,height);
  const max=Math.max(...values.flat().filter(x=>x!==null));
  const small=canvas.clientWidth<465;
  const day=values.findIndex(d=>d.includes(max));
  const hour=values[day].indexOf(max);
  function point(date:number,h:number,v:number):Point {
    return {x: 177+date*17.25-h*6.2, y: 272+h*4.85-date*1.63-v/max*205};
  }
  function line(a:Point,b:Point,color:string,w=1){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  const ridge=(pts:Point[])=>{
    if(pts.length<2)return;
    const first=pts[0];
    c.beginPath();c.moveTo(first.x,first.y);
    // Flat tangents at each local extremum keep the ink within the observed peaks.
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      const slope=(j:number)=>{
        const left=pts[j].y-(pts[j-1]??pts[j]).y;
        const right=(pts[j+1]??pts[j]).y-pts[j].y;
        return left*right<=0 ? 0 : (2*left*right)/(left+right);
      };
      c.bezierCurveTo(a.x+6,a.y+slope(i-1)/3,b.x-6,b.y-slope(i)/3,b.x,b.y);
    }

  };
  for(let n=0;n<30;n+=1)line(point(n,0,0),point(n,23,0),'#bbc4de',.65);
  for(let h=0;h<24;h++){
    const ink='#143cd7';
    const path=(pts:Point[],start:number,end:number)=>{
      if(pts.length<2)return;
      ridge(pts);
      c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
      const p=point(end,h,0),q=point(start,h,0);
      c.lineTo(p.x,p.y);c.lineTo(q.x,q.y);c.closePath();
      const g=c.createLinearGradient(0,84+h*5,0,252+h*5);
      g.addColorStop(0,'#2d55f0');g.addColorStop(.54,'#7295ff');g.addColorStop(1,'#e1e9ff');
      c.fillStyle=g;c.fill();
      c.lineWidth=1.25;c.strokeStyle='#153ed6';c.stroke();
    };
    let run:Point[]=[];
    for(let d=0;d<=values.length;d++){
      const v=values[d]?.[h];
      if(v==null){path(run,d-run.length,d-1);run=[];}
      else run.push(point(d,h,v));
    }
  }
  const p=point(day,hour,max);
  const right=p.x>420;
  const x=right?p.x-40:p.x+40, y=small?45:Math.max(41,p.y-64);
  line(p,{x,y},'#222d56',1);
  c.fillStyle='#153ed6';c.beginPath();c.arc(p.x,p.y,5.5,0,Math.PI*2);c.fill();
  c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
  const amount=max.toLocaleString('en-US')+' MW';
  const date=(day+1)+' Dec, '+String(hour).padStart(2,'0')+':00 UTC';
  c.textAlign=right?'right':'left';c.fillStyle='#112141';
  c.font='600 '+(small?29:21)+'px "DM Sans Variable",sans-serif';
  c.fillText(amount,x,y-8);
  c.font='500 '+(small?23:16)+'px "DM Sans Variable",sans-serif';c.fillStyle='#464e63';
  c.fillText(date,x+(right?-6:6),y+(small?19:12));
  return amount+' on '+date;
}
