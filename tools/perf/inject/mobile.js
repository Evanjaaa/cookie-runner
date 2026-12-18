// แทรกเฉพาะในหน้าเว็บทดสอบ ไม่รวมในเกมที่เผยแพร่
(() => {
  const tasks = {
    home: ['หน้าแรก', 60, 'อยู่หน้าแรก ไม่เปิดเมนูอื่น'],
    run: ['วิ่ง', 180, 'กระโดดและสไลด์ตามปกติ ถ้าจบเกมให้กดเล่นซ้ำ'],
    town: ['เมืองจำลอง', 120, 'เดินในโถงไปกลับ เล่นแบบออฟไลน์'],
    long: ['เล่นต่อเนื่อง', 600, 'วิ่งซ้ำและสังเกตอาการกระตุกช่วงท้าย'],
  };
  const prefix = 'meowzing-test-';
  const pending = () => Object.keys(localStorage).filter(k => k.startsWith(prefix));
  let sending = false;
  async function sync() {
    if (sending) return;
    sending = true;
    try {
      for (const k of pending()) {
        const body = localStorage.getItem(k);
        if (!body) continue;
        const r = await fetch('/sample', {method:'POST', headers:{'Content-Type':'application/json'},body,keepalive:true});
        if (!r.ok) break;
        localStorage.removeItem(k);
      }
    } catch { /* ส่งใหม่รอบหน้า */ }
    finally { sending = false; }
  }
  addEventListener('online',sync);
  if (location.pathname === '/') {
    const status = document.querySelector('#status');
    for (const [scene,[title,secs,hint]] of Object.entries(tasks)) {
      const section = document.createElement('section');
      section.innerHTML = '<h2>'+title+' · '+secs/60+' นาที</h2><p>'+hint+'</p><main></main>';
      for (const side of ['A','B']) {
        const link = document.createElement('a');
        link.href = '/'+side+'/'+(scene==='town'?'town.html?demo&spot=hall&':'index.html?')+'test='+scene;
        link.textContent = side==='A'?'A · ก่อนปรับ':'B · หลังปรับ';
        const result = document.createElement('small');
        result.id = side+'-'+scene;
        result.textContent = 'เริ่มทดสอบ';
        link.append(result);
        section.querySelector('main').append(link);
      }
      document.querySelector('#list').append(section);
    }
    async function refresh() {
      try {
        await sync();
        const data = await (await fetch('/summary')).json();
        for (const [id,g] of Object.entries(data)) {
          const sec = Math.floor(g.ms/1000);
          document.getElementById(id).textContent = (sec>=tasks[id.slice(2)][1]?'✓ ':'')+sec+' วินาที · '+g.fps+' FPS · P95 '+(g.p95??'—')+' ms · สะดุด '+g.spikes+' ครั้ง · ข้อผิดพลาด '+g.errors;
        }
        status.textContent = pending().length?'รอส่งอีก '+pending().length+' ชุด':'เชื่อมต่อแล้ว · บันทึกอัตโนมัติทุก 5 วินาที';
      } catch { status.textContent = 'ยังติดต่อคอมพิวเตอร์ไม่ได้ กรุณาตรวจ Wi-Fi'; }
    }
    refresh();
    setInterval(refresh,5000);
    return;
  }
  const side = location.pathname[1];
  const town = location.pathname.endsWith('town.html');
  const scene = town?'town':new URLSearchParams(location.search).get('test');
  if (!Object.hasOwn(tasks,scene)) {location.replace('/');return}
  const running = scene==='run'||scene==='long';
  const gfx = {same:true,scenes:Object.fromEntries(['home','room','run'].map(k=>[k,{level:'high',fps:60,res:'high'}]))};
  localStorage.setItem('cookie-runner:pref:gfxScenes',JSON.stringify(gfx));
  localStorage.setItem('cookie-runner:pref:gfx','"high"');
  localStorage.setItem('cookie-runner:stage','night');
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
  let seq=0, errors=0, stamp=null, last=null, start=null, resumedAt=0, frames=0, gaps=[], total=0;
  const target = tasks[scene][1]*1000;
  addEventListener('error',()=>errors++);
  addEventListener('unhandledrejection',()=>errors++);
  // นับสัญญาณวาดบน Canvas หลักเพียงครั้งเดียวต่อ timestamp เช่นเดียวกับ collector.js
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(t=>{
    stamp=t;
    try {return cb(t)} finally {stamp=null}
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const cv = document.getElementById(town?'town':'game');
    const ctx = cv.getContext('2d');
    const method = town?'setTransform':'getTransform', original = ctx[method];
    ctx[method] = function(...args) {
      // ตัด rAF ค้างก่อนเริ่มหรือกลับจากเมนู แต่รักษารอยต่อระหว่างชุด 5 วินาที
      if (start!==null && stamp!==null && stamp>=resumedAt && stamp!==last) {
        if (last!==null) gaps.push(Math.round((stamp-last)*10));
        last=stamp;
        frames++;
      }
      return original.apply(this,args);
    };
    const hud = document.createElement('div');
    hud.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:6px;padding:4px 8px;background:#23182ce6;color:white;font:12px system-ui;border-radius:0 0 12px 12px;white-space:nowrap;touch-action:manipulation';
    const info = document.createElement('span'), button = document.createElement('button');
    button.style.cssText='all:unset;background:#ffe3ac;color:#321832;border-radius:10px;padding:7px 10px;cursor:pointer';
    hud.append(info,button);
    document.body.append(hud);
    for (const name of ['pointerdown','touchstart','click']) hud.addEventListener(name,e=>e.stopPropagation());
    const now = ()=>performance.now();
    let enabled=false, finished=false, fps='—', p95='—', storing=true;
    // บันทึกเฉพาะตอนสถานะเปลี่ยน พร้อมลำดับเฟรมแรกในชุดที่ใช้สถานะนั้น
    let marks=[], previous=null;
    window.__mobileScene=(stage,gate,event)=>{
      if (start===null || stamp===null || stamp<resumedAt) return;
      if (previous && previous.stage===stage && previous.gate===gate && previous.event===event) return;
      previous={stage,gate,event};
      if (marks.length<100) marks.push({frame:frames,...previous});
    };
    function flush(reason) {
      const t=now();
      if (start!==null && t-start>=1) {
        const ms=Math.round(t-start);
        const row={id,seq,side,scene,ms,frames,gaps,width:cv.width,height:cv.height,dpr:Math.round(devicePixelRatio*100),errors,marks,reason};
        try {localStorage.setItem(prefix+id+'-'+seq,JSON.stringify(row))}
        catch {storing=false;enabled=false;start=null;return}
        seq++;total+=ms;errors=0;frames=0;gaps=[];marks=[];previous=null;
        sync();
      }
      start=reason==='interval'?t:null;
      if (start===null) last=null;
    }
    function ready() {
      if (document.hidden || document.getElementById('splash')) return false;
      if (town) return true;
      if (!running) return !document.getElementById('startPanel').classList.contains('hidden');
      return !document.querySelector('.stage .panel:not(.hidden)');
    }
    function update() {
      if (!storing) {info.textContent='พื้นที่บันทึกเต็ม';button.textContent='กลับ';return}
      if (!enabled) {
        info.textContent=finished?(pending().length?'รอส่งผล':'บันทึกแล้ว ✓'):side+' · '+tasks[scene][0];
        button.textContent=finished?'กลับ':'เริ่มวัด';
        button.disabled=!finished && (document.readyState!=='complete'||!!document.getElementById('splash'));
        if (button.disabled) button.textContent='กำลังโหลด';
        return;
      }
      if (!ready()) {
        if(start!==null) flush(document.hidden?'hidden':'panel');
        info.textContent='พักเวลา · กลับเข้าเกมเพื่อวัดต่อ';
        return;
      }
      if (start===null) resumedAt=start=now();
      const ms=now()-start;
      if (ms>=900) {
        fps=(frames*1000/ms).toFixed(1);
        p95=gaps.length<20?'—':([...gaps].sort((a,b)=>a-b)[Math.ceil(gaps.length*.95)-1]/10);
      }
      const avg = fps>0 ? (1000/fps).toFixed(1) : '—';
      info.textContent=side+' · '+Math.floor((total+ms)/1000)+'s · '+fps+' FPS · '+avg+' ms · P95 '+p95+' ms'+(pending().length>1?' · รอส่ง':'');
      if (total+ms>=target) {flush('complete');enabled=false;finished=true;update()}
      else if(ms>=5000) flush('interval');
    }
    button.onclick=()=>{
      if (enabled||finished||!storing) {flush('stop');location.href='/';return}
      if (!town) {
        document.getElementById('titlePanel').classList.add('hidden');
        document.getElementById('homeBtn').click();
        if (running) {
          document.getElementById('stageGo').click();
          document.getElementById('introPanel').dispatchEvent(new Event('pointerdown'));
        }
      }
      enabled=true;button.textContent='จบ';update();
    };
    // เห็นเมนูทันทีที่ class เปลี่ยน แทนการรอรอบ HUD 500 ms
    if (!town) {
      const panels=new MutationObserver(()=>{
        if (enabled && (start!==null)!==ready()) update();
      });
      for(const panel of document.querySelectorAll('.stage .panel')) {
        panels.observe(panel,{attributes:true,attributeFilter:['class']});
      }
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden) flush('hidden');else update()});
    addEventListener('pagehide',()=>flush('pagehide'));
    update();
    setInterval(update,500);
    setInterval(sync,5000);
  });
})();
