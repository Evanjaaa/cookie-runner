// Shared by the pastry case, the flying treat and the cat's paws.
// Paint each recipe once at 2x. The caller clips bites in local coordinates.
const ink = '#99627A', milk = '#FFF9E6';
function paint(c, id) {
  c.lineJoin = c.lineCap = 'round';
  const glaze = (y, end, ...colors) => {
    const g = c.createLinearGradient(-8, y, 4, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  function path(d, fill, stroke = null, w = 3) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); }
  }
  function dot(x, y, w, h, fill, edge, a = 0) {
    c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); }
  }
  function berry(x, y, k) {
    c.save(); c.translate(x,y); c.scale(k,k);
    path('M-13 -3 C-13 -18 14 -18 13 -3 Q11 9 0 15 Q-11 11 -13 -3Z',glaze(-10,12,'#FF98A3','#F46990','#CA5085'));
    path('M0 -9 Q-13 -17 -12 -8 L-5 -8 L-7 -3 L0 -7 L6 -3 L5 -9 L13 -8 Q8 -16 0 -9','#74BB69');
    for (const [u,v] of [[-7,1],[0,-1],[7,1],[-2,7],[3,6]]) dot(u,v,1,1.6,'#FFE594');
    dot(-7,-4,3,2,'#FFFFFFCB',null,-.6); c.restore();
  }
  function smile(y) {
    c.save(); c.translate(0,y);
    path('M-23 0 Q-17 -9 -11 0 M11 0 Q17 -9 23 0 M-6 4 Q-4 10 0 5 Q4 10 6 4',null,ink,3);
    dot(-26,5,6,3,'#FF879B'); dot(26,5,6,3,'#FF879B'); c.restore();
  }
  const pastry = glaze(-34,36,'#FFF1B6','#F7CE8D','#E29C64','#BD7559');
  const pink = glaze(-40,23,'#FFE6EF','#F7B6D2','#E87EAB');
  if (id === 'fish' || id === 'taiyaki') {
    const waffle = id === 'taiyaki';
    path('M29 0 Q49 -24 60 -22 Q54 0 60 22 Q46 23 29 0Z',pastry);
    path('M42 -2 L54 -11 M42 2 L54 11',null,'#BA7A5B',2);
    if (waffle) path('M-21 -21 Q-4 -46 21 -23 L18 24 Q4 40 -14 24Z',pastry);
    dot(-7,0,49,waffle ? 31 : 28,waffle ? pastry : glaze(-28,30,'#FFF6CA','#FFCE78','#DBA066'));
    if (waffle) {
      path('M-13 -27 Q2 0 -13 27 M-4 -12 Q22 -6 1 6Z',null,'#BA7856',3);
      for (const x of [9,21,32]) for (const y of [-12,2,16]) {
        if (x===32 && y===16) continue;
        path('M'+x+' '+(y-6)+' q10 6 0 12',null,'#BC7F5D',2.5);
      }
    } else {
      path('M-8 -20 Q28 -16 31 0 Q22 19 -8 20 Q5 1 -8 -20Z','#FFF6E4');
      path('M12 10 C-10 -4 9 -14 12 -5 C20 -16 31 -2 12 10','#F97490',null);
      for (let i=0;i<20;i++) dot(-7+43*Math.cos(i*.314),22*Math.sin(i*.314),1.4,1.4,'#B86838');
    }
    dot(-33,-5,5,6,ink); dot(-34,-7,2,2,'white'); dot(-31,6,7,3,'#FA8B7B');
    path('M-50 2 Q-46 9 -41 3',null,ink,2.5);
    path('M-36 -15 Q-25 -22 -17 -21',null,'#FFF3C8',3);
  } else if (id === 'cupcake') {
    path('M-40 -1 L-30 38 Q0 46 30 38 L40 -1Z',glaze(0,40,'#FFDA91','#C27349','#AD6862'));
    for (let i=-3;i<=3;i++) path('M'+i*10+' 7 l'+(-i*2)+' 29',null,'#FFDB97',4);
    path('M-42 -3 Q-45 -13 -30 -18 Q-37 -29 -15 -33 Q-8 -46 17 -35 Q39 -32 31 -19 Q52 -10 40 3 Q31 14 18 6 Q10 17 -5 9 Q-19 15 -27 6 Q-43 11 -42 -3Z',pink);
    path('M-35 -5 C-22 -18 12 -4 29 -19 M-25 -23 Q1 -20 16 -32',null,'#FFF6EB',5);
    berry(2,-43,1);
    for (const [x,y] of [[-28,0],[2,1],[28,-6],[-15,-16],[21,-24]]) dot(x,y,2.7,2.7,'#FFF5AE');
  } else if (id === 'macaron') {
    path('M-43 -9 Q-57 0 -43 11 H43 Q55 0 43 -9Z',milk);
    path('M-43 0 Q-17 6 0 0 T43 0',null,'#D66794',4);
    for (const d of [-1,1]) {
      c.save(); c.scale(1,d);
      path('M-46 9 C-46 45 46 45 46 9Z',glaze(8,34,'#D976A3','#FF90B8','#FFDCE5'));
      for(let x=-40;x<=40;x+=8) dot(x,11,4.5,3.3,'#FFADBF');
      c.restore();
    }
    path('M-32 -20 Q-20 -30 -7 -28',null,'white',4);
    berry(22,-31,.77);
  } else if (id === 'donut') {
    dot(0,3,48,41,pastry);
    path('M-44 -7 L-41 -48 Q-38 -55 -18 -34 Q0 -41 18 -34 Q38 -55 41 -48 L44 -7 Q52 16 36 16 Q27 32 12 23 Q0 37 -14 23 Q-34 32 -36 17 Q-51 11 -44 -7Z',pink);
    for(const d of [-1,1]) {
      c.save(); c.scale(d,1); path('M25 -31 L36 -42 L37 -24Z','#FF708F',null);
      path('M32 -4 l10 -3 M32 1 l9 3',null,ink,2); c.restore();
    }
    smile(-10); dot(0,11,11,9,'#C88868');
    c.globalCompositeOperation='destination-out'; dot(0,13,9,6,'black'); c.globalCompositeOperation='source-over';
    for (const [x,y,col] of [[-21,-23,milk],[12,-27,'#93ECFF'],[28,12,milk],[-27,10,'#FFE59E'],[-5,-28,'#FFEB88']]) dot(x,y,5,2,col,null,x);
  } else if (id === 'pudding') {
    path('M-32 -25 Q0 -34 32 -25 L46 30 Q46 45 0 45 Q-46 45 -46 30Z',glaze(-20,44,'#E99E68','#FFE9AA','#FFF3AC','#EDB670'));
    path('M-32 -26 Q0 -41 32 -26 L35 -10 Q29 -14 26 -6 Q20 3 16 -11 Q10 -18 6 -12 Q-2 -5 -9 -14 Q-17 -19 -23 -6 Q-30 0 -35 -11Z',glaze(-30,-8,'#FFA350','#AD6154','#EAA16A'));
    dot(0,-30,22,7,milk); berry(2,-42,.82);
    path('M-29 -1 L-34 23',null,'#FFFFDD',5); smile(11);
  } else if (id === 'onigiri') {
    path('M-42 -9 L-36 -50 Q-34 -55 -12 -39 Q0 -44 12 -39 Q34 -55 36 -50 L42 -9 Q63 39 35 41 Q0 46 -35 41 Q-63 39 -42 -9Z',glaze(-40,42,'#FFF8E2','#FFFFFF','#D8C8F1'));
    for (const d of [-1,1]) {
      c.save(); c.scale(d,1); path('M19 -34 L32 -44 L35 -25Z','#FFB2AA',null);
      for (let i=0;i<7;i++) dot(32+i%3*4,-15+i*8,2,4,'#E2D6CF',null,i);
      c.restore();
    }
    smile(-9);
    path('M-17 14 Q0 11 17 14 L19 42 H-19Z',glaze(13,42,'#797A96','#534966'));
    dot(0,32,6,4,milk); for(const x of [-6,0,6]) dot(x,25+Math.abs(x)*.35,2,2.5,milk);
  }
}

const sprites = new Map();
export function pastrySprite(id) {
  if (!sprites.has(id)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const c = canvas.getContext('2d');
    c.scale(2,2); c.translate(64,64); paint(c,id);
    sprites.set(id,canvas);
  }
  return sprites.get(id);
}
/** แปะขนมในกรอบ x, y กว้าง size — ผืน soft (จะอ่านพิกเซลกลับ) วาดเส้นตรง ๆ */
export function placePastry(c,id,x,y,size) {
  if (!c.soft) { c.drawImage(pastrySprite(id),x,y,size,size); return; }
  c.save(); c.translate(x+size/2,y+size/2); c.scale(size/128,size/128); paint(c,id); c.restore();
}
export function serve(c,id,t=0) {
  const jiggle = id === 'pudding' ? Math.sin(t * .3) * .05 : 0;
  c.drawImage(pastrySprite(id), -64*(1+jiggle), -64, 128*(1+jiggle), 128);
}
