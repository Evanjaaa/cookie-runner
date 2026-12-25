// Town promenade. One repeating strip per stone finish, anchored in world space.
import { GY, ROAD_B, REALM } from './layout.js';

const PERIOD = 384, CURB = ROAD_B - GY - 4, END = ROAD_B - GY + 16;
const patterns = new WeakMap();
const TAU = Math.PI * 2;
export const royalSpan = gate => [gate-143,gate+1610];   // ขอบนอกเสาซ้ายของซุ้ม → สุดเขตปราสาท (REALM.end)
const ROYAL = royalSpan(REALM.gate);

function stonework(royal) {
  const tile = document.createElement('canvas');
  tile.width = PERIOD * 3;
  tile.height = END * 3;
  const g = tile.getContext('2d');
  g.scale(3, 3);
  const band = (y, h, ...colors) => {
    const fill = g.createLinearGradient(0, y, 0, y+h);
    colors.forEach((col,i) => fill.addColorStop(i/(colors.length-1),col));
    return fill;
  };
  const strip = (y,h,...colors) => {
    g.fillStyle = band(y,h,...colors);
    g.fillRect(0,y,PERIOD,h);
  };
  const dot = (x,y,a,b,col) => {
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x,y,a,b,0,0,TAU); g.fill();
  };
  const gem = (x,y,w,h,col) => {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x-w,y); g.lineTo(x,y-h); g.lineTo(x+w,y); g.lineTo(x,y+h); g.fill();
  };

  // Staggered polished slabs. Smaller stones along the rear edge.
  const marble = royal
    ? [['#FFF9FF','#E5D6F8'],['#EADCFB','#C1AAE8'],['#F4E9FF','#D3C1F3']]
    : [['#FFF4DE','#F2CABD'],['#FFE5DE','#E8B6B8'],['#FFF1E1','#EEC5C3']];
  strip(0,CURB,royal?'#A38AC9':'#C89399',royal?'#D8BDE6':'#E7BFB6');
  for (const [row,y,h,w] of [[0,0,13,64],[1,13,16,96],[2,29,19,96]]) {
    for(let i=-1;i<=PERIOD/w;i++){
      const x=i*w+(row===1?28:-20), j=(i+PERIOD/w)%(PERIOD/w);
      const palette=marble[(j+row*2+(j===3?1:0))%3];
      g.fillStyle=band(y,h,'#FFFBF7',palette[0],palette[1]);
      g.beginPath(); g.roundRect(x+.65,y+.5,w-1.3,h-1,2.2); g.fill();
      g.fillStyle='#FFFFFF99';
      g.beginPath(); g.roundRect(x+2.5,y+1,w-5,1,0.5); g.fill();
      g.fillStyle='#86558A21'; g.fillRect(x+3,y+h-1.6,w-6,1);
      // A few fine mineral veins rather than noisy texture under the paws.
      const px=x+w*.39+(j%3)*6;
      g.strokeStyle='#FFFFFF52'; g.lineWidth=.65;
      g.beginPath(); g.moveTo(px-13,y+h*.76);
      g.bezierCurveTo(px-5,y+h*.77,px+1,y+h*.27,px+20,y+h*.34); g.stroke();
      if(row===2 && j%2===1){
        const cx=x+w/2;
        dot(cx,y+11,4.3,2.7,'#FFFAF39C');
        for(const d of [-4.7,-1.7,1.7,4.7]) dot(cx+d,y+5.8+Math.abs(d)*.34,1.3,1.2,'#FFFAF3A8');
      }
    }
  }
  // Angled glints embedded in the surface, with soft edges.
  for(const x of [48,65,238,315]){
    const l=g.createLinearGradient(x,0,x+30,15);
    l.addColorStop(0,'#FFFAF600'); l.addColorStop(.26,'#FFFFFF4D'); l.addColorStop(1,'#FFF7EE00');
    g.fillStyle=l; g.fillRect(0,0,PERIOD,CURB);
  }
  strip(0,16,'#6A457A55','#8F629000');
  strip(0,1.2,'#FFF0D489','#FFF9E660');
  // Brass fillet, enamel fascia and pearl-and-star inlay at the waterline.
  strip(CURB-2,2,'#DA9366','#FFEBAD','#D59162');
  strip(CURB,END-CURB,'#FFF1F5','#D2B1D9','#A58AC4','#82629F');
  strip(CURB+2,1,'#FFFFF6','#FFF7E8');
  strip(CURB+5,1,'#A27296','#FFEDC2');
  for(let x=0;x<PERIOD;x+=48){
    g.fillStyle='#65428742'; g.fillRect(x,CURB+6,.9,13);
    g.fillStyle='#FFF9FA72'; g.fillRect(x+1,CURB+6,.8,12);
    dot(x+12,CURB+10,.95,.95,'#FFF0C2');
    dot(x+36,CURB+10,.95,.95,'#FFF0C2');
    gem(x+24,CURB+10,6,4,'#FFF8DC');
    gem(x+24,CURB+10,4,3,x%96?'#EB9CB3':'#EDBA69');
    dot(x+23,CURB+9,.8,.6,'#FFF7EB');
  }
  strip(END-4,4,'#AE84AF','#FEE4B0','#A57591','#795993');
  return tile;
}

/** royal = [ต้น, ปลาย] ของช่วงถนนหลวง (หน้าจัดเมืองส่งตำแหน่งปราสาทที่กำลังลากมา) */
export function drawPaving(c, camX, vw, royal = ROYAL) {
  // Patterns follow the canvas transform as the camera pans; no per-tile draws.
  let pair = patterns.get(c);
  if (!pair) { pair = []; patterns.set(c,pair); }
  const start = camX - 10, end = camX + vw + 10;
  c.save(); c.translate(0,GY); c.scale(1/3,1/3);
  const cut = x => Math.max(start,Math.min(end,x)), [a,b] = [cut(royal[0]),cut(royal[1])];
  for(const [kind,x0,x1] of [[0,start,a],[1,a,b],[0,b,end]]){
    if(x1<=x0) continue;
    c.fillStyle = pair[kind] ??= c.createPattern(stonework(kind),'repeat-x');
    c.fillRect(x0*3,0,(x1-x0)*3,END*3);
  }
  c.restore();
}
