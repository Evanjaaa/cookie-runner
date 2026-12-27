import assert from 'node:assert/strict';
import { launch, prepare, sleep } from './lib/cdp.mjs';
import { startServer } from './lib/server.mjs';

const server = await startServer({ port: 5197 });
let browser;
try {
  browser = await launch({
    extra: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'],
  });
  const { cdp } = browser;
  await prepare(cdp);
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: 'const raf = window.requestAnimationFrame; window.requestAnimationFrame = (fn) => setTimeout(() => raf(fn), 180); window.cancelAnimationFrame = clearTimeout;' });
  const exceptions = [];
  cdp.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    exceptions.push(exceptionDetails.exception?.description || exceptionDetails.text);
  });
  const evaluate = (expression) => cdp.evaluate(expression, { gesture: true });
  async function open(query) {
    await cdp.send('Page.navigate', { url: server.url + query });
    for (let i = 0; i < 120; i++) {
      if (await evaluate('document.readyState === "complete" && !!window.__game')) return;
      await sleep(100);
    }
    throw new Error('รอ Runner เปิดนานเกินกำหนด');
  }
  const enter = `document.getElementById('startBtn').click();
    document.getElementById('modeBoss').click();
    document.getElementById('wkGo').click();`;

  await open('');
  assert.equal(await evaluate(`${enter} Boolean(__game.weekly)`), false, 'หน้าเกมปกติต้องเข้าทดสอบไม่ได้');
  await open('?weekly=1');
  await evaluate("Promise.all([import('/src/render/bosses/banana.js').then(m=>m.loadBananaBoss()),import('/src/render/minions/banana.js').then(m=>m.loadBanana())])");
  const result = await evaluate(`(async () => {
    const g = __game;
    const check = (condition, text) => { if (!condition) throw Error(text); };
    const click = (id) => document.getElementById(id).click();
    const visible = (id) => !document.getElementById(id).classList.contains('hidden');
    const step = g.update.bind(g);
    g.update = () => {};
    // จุดค้างของ Weekly เขียนได้คีย์เดียว · ของอื่นทั้งหมด (XP ทอง สถิติ รางวัล) ต้องไม่ขยับ
    const SAVE = 'cookie-runner:weekly';
    const persisted = () => JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== SAVE).sort(([a], [b]) => a.localeCompare(b)));
    const saved = () => JSON.parse(localStorage.getItem(SAVE));
    localStorage.removeItem(SAVE);
    const before = persisted();
    const until = (fn, max, text) => {
      for (let i = 0; i < max; i++) { if (fn()) return; step(1); }
      check(fn(), text);
    };
    const transitions = [];
    // แต่ละด่านเล่นแยกรอบ: วิ่งจนจบด่าน → หน้าสรุป → กดไปด่านถัดไปเอง
    function reachBoss(record, skipPickups = false) {
      while (!g.weeklyBoss) {
        const index = g.weekly.index, spare = g.lives;
        if (skipPickups) for (const pickup of g.weekly.pickups) pickup.got = true;
        for (let f = 0; f < 5000 && !g.weekly.outcome; f++) { drive(record); step(1); }
        check(g.weekly.outcome === 'cleared' && g.weekly.index === index && visible('weeklyResultPanel'), 'จบด่าน = จบรอบ ' + (index + 1) + ' ' + g.weekly.outcome);
        const end = { lives: g.lives, stars: g.weekly.stars, items: g.weekly.itemCount, score: g.score };
        const camera = g.camera;
        for (let i = 0; i < 90; i++) step(1);
        check(g.camera === camera && g.weekly.index === index, 'ไม่วิ่งต่อเข้าด่านถัดไปเอง');
        const s = saved();
        check(s.index === index + 1 && s.lives === end.lives && s.stars === end.stars && s.score === end.score, 'จำจุดที่ค้างไว้ถูกต้อง');
        click('weeklyNextBtn');
        check(g.weekly.index === index + 1 && g.lives === end.lives && g.weekly.stars === end.stars &&
          g.weekly.itemCount === end.items && g.score === end.score && g.lives <= spare, 'ข้อมูลรอบต้องส่งต่อ');
        if (record) transitions.push({ stage: g.weekly.index + 1, ...end });
      }
      check(g.weekly.index === 4 && !g.weekly.outcome, 'ด่าน 5 ต้องเข้าสนามบอส');
    }
    function drive(record) {
        if (g.stage.id === 'banana') {   // ด่าน 1 ของจริง ยาวราว 70 วินาที ต้องหลบเป็น
          const p = g.player, x = g.camera + 220 + p.ox, low = (o) => o.y + o.h < 302;
          const near = g.level.obstacles.filter(o => !o.smashed && o.x + o.w > x - 30 && o.x - x < 78);
          const slide = near.some(low), ahead = near.find(o => !low(o) && o.x > x && o.x + o.w / 2 - x < 112);
          g.setSlide(slide);
          if (!slide && ahead && p.onGround) g.jump();
          return;
        }
        if (!record) {
          const p = g.player, x = g.camera + 220 + p.ox;
          const near = g.level.obstacles.filter(o => o.x + o.w > x - 30 && o.x - x < 100);
          const slide = near.some(o => o.y + o.h < 302);
          const danger = near.some(o => o.y + o.h >= 302) ||
            g.level.pits.some(pit => pit.x > x - 10 && pit.x - x < 80);
          g.setSlide(slide);
          if (!slide && danger && p.onGround) g.jump();
        }
    }

    ${enter}
    for (let i = 0; i < 160 && !g.weekly; i++) await new Promise(resolve => setTimeout(resolve, 40));
    check(g.weekly?.index === 0 && g.lives === 9 && g.stage.id === 'banana', 'เริ่มด่าน 1 ด้วยหัวใจ 9');
    g.takeHit(200, 200);
    check(g.lives === 8, 'โดนชนแล้วเสียหัวใจหนึ่งดวง');
    check(!g.skillGauge() && !g.useSkill() && !g.talents.t, 'Weekly ไม่ใช้สกิลและพรสวรรค์');
    for (let i = 0; i < 8; i++) { g.invuln = 0; g.takeHit(200, 200); }
    check(g.weekly.outcome === 'lost' && !saved(), 'แพ้ด่าน 1 ไม่ทิ้งจุดค้าง');
    click('weeklyNextBtn');
    check(g.weekly.index === 0 && g.lives === 9 && !g.weekly.outcome, 'ลองด่านเดิมอีกครั้งด้วยของเท่าตอนเข้า');
    reachBoss(true);
    check(transitions.length === 4 && g.weekly.stars > 5 && g.weekly.itemCount > 0, 'ส่งดาวเกิน 5 และไอเทมถึงบอส');
    const carried = g.weekly.stars;
    let s = g.weeklyBoss.state;
    until(() => s.sp, 700, 'ดาวสะสมเปิดฉากปะทะได้');
    check(g.weekly.stars === carried - 5, 'หักดาวห้าดวงครั้งเดียวและคงดาวส่วนเกิน');
    const bossLife = g.lives;
    click('btnPause');
    const pausedAt = s.f;
    step(120);
    check(s.f === pausedAt && g.weekly.stars === carried - 5, 'พักแล้วจังหวะปะทะกับยอดดาวต้องหยุด');
    click('resumeBtn');
    until(() => !s.sp, 900, 'ปล่อย QTE ให้หมดเวลา');
    check(g.weekly.stars === carried - 2 && g.lives === bossLife - 1 && s.boss.crack === 0, 'พลาดคืนสามดาว เสียหัวใจหนึ่ง ไม่มีดาเมจบอส');
    check(!g.weekly.resolveClash(null, false) && g.weekly.stars === carried - 2, 'ห้ามคืนพลังซ้ำ');
    click('btnPause'); click('quitBtn');
    check(g.weekly.outcome === 'quit' && visible('weeklyResultPanel'), 'ออกจากสนามบอสได้');
    click('weeklyNextBtn');
    check(g.weekly.index === 4 && g.weeklyBoss && g.weekly.stars === carried && g.lives === transitions[3].lives, 'กลับเข้าด่าน 5 ด้วยของเท่าตอนเข้า');
    click('btnPause'); click('quitBtn');

    click('weeklyFreshBtn'); click('confirmYes');
    await new Promise(resolve => setTimeout(resolve, 60));
    check(!saved() && g.weekly.index === 0 && g.lives === 9 && !g.weeklyBoss &&
      g.weekly.stars === 0 && g.weekly.itemCount === 0 && g.score === 0, 'เริ่มใหม่ต้องล้างรอบและสถานะบอส');
    // จำลองการวิ่งผ่านของเก็บทั้งหมดก่อนเข้าด่าน 5 จากนั้นใช้เฉพาะอินพุตจริงในสนาม
    reachBoss(false, true);
    check(g.weekly.stars === 0 && g.weekly.itemCount === 0, 'เข้าสู้จากศูนย์');
    s = g.weeklyBoss.state;
    const scene = document.createElement('canvas');
    scene.width = 960; scene.height = 420;
    const context = scene.getContext('2d');
    const painted = new Set(), damage = [];
    const bossStartHearts = g.lives;
    for (let f = 0; f < 20000 && !g.weekly.outcome; f++) {
      const b = s.boss, p = s.P;
      const beforeHit = g.lives;
      const phase = s.sp?.ph || b.state;
      if (!painted.has(phase)) { g.draw(context); painted.add(phase); }
      if (s.sp) {
        if (s.sp.ph === 'aim' && s.sp.f === 48) {
          document.getElementById('stage').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          g.jump(); // กดซ้ำในหน้าต่างเดียวกันต้องไม่นับเพิ่ม
        }
      } else if (s.grab) {
        if (f % 3 === 0) g.jump();
      } else if (b.state !== 'defeat') {
        const x = 220 + s.gx, dx = (a) => a.x - x;
        const mid = b.nanas.some(a => a.ln === 'mid' && dx(a) > -23 && dx(a) < 74);
        const low = b.nanas.some(a => a.ln === 'low' && dx(a) > 30 && dx(a) < 115);
        const trunk = b.stumps.find(a => a.wx - s.cam - x > -7 && a.wx - s.cam - x < 106);
        const grab = b.grab;
        const grabMid = grab?.kind === 'grabHigh';
        const grabLow = grab?.kind === 'grabLow' && b.state === 'grabWind' && b.st > b.W - .16;
        const grabTop = grab?.kind === 'grabAbove' && grab.ph === 'slam';
        const leap = b.mobs.some(m => m.ph === 'leap' && m.f >= 7);
        const slide = mid || grabMid || (b.state === 'laser' && b.st >= .5);
        g.setSlide(slide);
        if (!slide && p.onGround && (low || trunk || grabLow || grabTop || leap || s.cling)) g.jump();
        if (!slide && !p.onGround && p.jumps === 1 && p.vy >= -3 && (trunk?.tall || s.cling || grabTop)) g.jump();
      }
      step(1);
      if (g.lives < beforeHit) damage.push({ f:s.f, state:phase, y:p.y, slide:p.sliding });
    }
    check(g.weekly.outcome === 'won' && s.boss.crack === 3 && visible('weeklyResultPanel'),
      'ชนะจากศูนย์ด้วยอินพุตจริง · ผล ' + JSON.stringify({ outcome:g.weekly.outcome, lives:g.lives, hits:s.boss.crack, stars:g.weekly.stars, f:s.f, state:s.boss.state, damage, bossStartHearts }));
    check(g.weekly.itemCount === 0 && !visible('overPanel'), 'Win ของ Weekly แยกจาก Runner');
    const win = { bossHits: s.boss.crack, stars: g.weekly.stars, items: g.weekly.itemCount, score: g.score, hearts: g.lives };
    const completed = g.weekly;
    for (let i = 0; i < 120; i++) step(1);
    g.finishWeekly('quit');
    check(completed.outcome === 'won' && completed.index === 4 && g.score === win.score, 'จบครั้งเดียวและไม่วน');
    check(saved().index === 5, 'จำว่าชนะแล้ว');
    click('weeklyNextBtn');
    check(g.weekly.index === 0 && g.lives === 9 && g.weekly.stars === 0 && g.score === 0, 'เล่นอีกครั้ง = การผจญภัยใหม่');
    for (let i = 0; i < 9; i++) { g.invuln = 0; g.takeHit(200, 200); }
    check(g.lives === 0 && g.weekly.outcome === 'lost' && visible('weeklyResultPanel'), 'หัวใจหมดต้องแพ้');
    click('weeklyHomeBtn');
    check(g.weekly === null && visible('startPanel'), 'กลับหน้าแรกโดยล้างรอบ Weekly');
    check(before === persisted(), 'Weekly ต้องไม่เขียน XP คะแนน ไอเทม หรือรางวัล');
    g.start();
    for (let i = 0; i < 20; i++) step(1);
    check(g.weekly === null && g.lives === 9 && g.score > 0, 'Runner ปกติยังเล่นได้');
    return { transitions, win, zeroStarRun: { bossStartHearts, damage }, missedClash: { before: carried, after: carried - 2 }, rendered: [...painted],
      defeat: true, quit: true, cleanRestart: true, noStorageWrites: true };
  })()`);
  await cdp.send('Page.navigate', { url: server.url + 'gameplay-lab.html' });
  for (let i = 0; i < 120 && !(await evaluate('!!window.__step && !!window.__gp')); i++) await sleep(100);
  const lab = await evaluate(`(() => {
    [...document.querySelectorAll('#modes button')].find(b => b.textContent.includes('บอสกล้วย')).click();
    __pause(); let S = __gp(), B = S.boss;
    for (let i = 0; i < 390 && B.state !== 'throw'; i++) __step();
    if (B.state !== 'throw') throw Error('แล็บต้องเริ่มด้วยท่าปากล้วย');
    const attackFrame = S.f;
    __seek(attackFrame - 12); __seek(attackFrame);
    S = __gp(); B = S.boss;
    if (B.state !== 'throw') throw Error('ย้อนเฟรมแล้วกลับมาท่าเดิมในแล็บ');
    B.hope = __cfg.need; __step();
    for (let i = 0; i < 150 && S.sp?.ph !== 'aim'; i++) __step();
    if (S.sp?.ph !== 'aim') throw Error('แล็บต้องเปิด QTE');
    __step(48); __input('hope');
    for (let i = 0; i < 350 && S.sp; i++) __step();
    if (B.crack !== 1 || S.sp) throw Error('ผลปะทะในแล็บต้องเหมือนเดิม');
    const hearts = S.hearts;
    B.hope = __cfg.need; __step();
    for (let i = 0; i < 450 && S.sp; i++) __step();
    if (S.sp || S.hearts !== hearts - 1 || B.hope !== 3 || B.crack !== 1) throw Error('ผลกดพลาดในแล็บต้องเหมือนเดิม');
    return { firstAttack: 'throw', hits: B.crack, afterMiss: B.hope, rewind: true };
  })()`);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ ...result, lab, exceptions }, null, 2));
} finally {
  if (browser) await browser.close();
  await server.close();
}
