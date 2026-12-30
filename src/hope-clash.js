import { GROUND_Y as G, PLAYER_X, BODY } from './config.js';
import { HOPE, hopeJudge, hopeOk } from './render/hope-power.js';
import { BANANA_BOSS_ACT } from './render/bosses/banana.js';

const PX = PLAYER_X + BODY.standW / 2;
const BOSS_X = 760;
const ease01 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

/** ลำดับปะทะ 60 ขั้นต่อวินาทีร่วมกัน โดยแต่ละโหมดจัดการยอดพลังของตัวเอง */
export function createHopeClash({
  CAT_H, frontGap, crystalAt, crackNote, play, dust, burst, fx, note, mark, shake, hurt,
  recordResult = () => {}, afterClash = () => {}, hits = 3,
}) {
  let S;
  function hopeStart(B) {
    const P = S.P;
    P.setSlide(false);
    S.gx = 0;
    S.sp = { ph: 'rush', f: 0, tap: null, res: null, dx: 0, y0: P.y, tx: B.x - frontGap(B) - PX };
    B.bolts = []; B.rings = []; B.rain = []; B.fogs = []; B.stars = [];
    note('บอสเวียนหัว! พุ่งเข้าไปเลย', 90);
    play('hopeRush');
    mark('boss');
  }
  const hopeGo = (ph) => { S.sp.ph = ph; S.sp.f = 0; };
  function hopeStep() {
    const sp = S.sp, B = S.boss, P = S.P;
    sp.f++;
    if (B.hitT != null) B.hitT += 1 / 60;
    switch (sp.ph) {
      case 'rush': {                       // เร่งขึ้นเรื่อย ๆ (ease-in) จนถึงหน้าบอส · ตัวที่ลอยอยู่ค่อย ๆ ลงพื้น
        const k = Math.min(1, sp.f / HOPE.rush);
        B.x += (BOSS_X - B.x) * 0.25; sp.tx = B.x - frontGap(B) - PX;
        sp.dx = sp.tx * k * k;
        P.y = sp.y0 + (G - sp.y0) * ease01(k); P.vy = 0;
        if (sp.f % 4 === 1) dust(PLAYER_X + sp.dx + S.cam, G, 3);
        if (sp.f >= HOPE.rush) {
          P.y = G; P.onGround = true; P.jumps = 0;
          shake(6); hopeGo('cut'); play('hopeCharge');
        }
        break;
      }
      case 'cut': if (sp.f >= HOPE.cut) hopeGo('aim'); break;
      case 'aim':
        if (sp.tap == null && sp.f >= HOPE.aim) { sp.res = 'late'; sp.tap = sp.f; play('hopeMiss'); }
        if (sp.tap != null && sp.f - sp.tap >= HOPE.judge) hopeGo(hopeOk(sp.res) ? 'blast' : 'miss');
        break;
      case 'blast': if (sp.f === 6) play('hopeBeam'); if (sp.f >= HOPE.blast) hopeGo('strike'); break;
      case 'strike':                      // ดาวแห่งความหวังพุ่งจากหัวน้องเข้าผลึก → ร้าว 1 รอย บอสสะดุ้ง
        if (sp.f === HOPE.impact) {
          recordResult(true);
          B.crack++; B.hitT = 0; shake(12); play(B.kind === 'banana' ? 'bananaHit' : 'stumpHit');
          const [cx, cy] = crystalAt(B);
          fx('hit', cx, cy); burst(cx + S.cam, cy, 26, 'crystal', 8); burst(cx + S.cam, cy, 14, 'letter', 6);
        }
        if (sp.f >= HOPE.strike) { sp.from = sp.dx; hopeGo('back'); }
        break;
      case 'miss': if (sp.f >= HOPE.miss) {
        B.state = B.kind === 'banana' ? 'counter' : 'warn'; B.st = 0; hopeGo('counter'); play(B.kind === 'banana' ? 'bananaRoar' : 'stumpWarn');
        // บอสกล้วย (ผู้ใช้ 29 พ.ย.): ง้างหมัดต่อยน้องกระเด็น แทนกระแทกพื้นส่งคลื่นฝุ่น — หมัดเล็งกลางตัวน้อง (B.hand) โดนตอน counter.hit
        if (B.kind === 'banana') {
          sp.bonk = Math.round(BANANA_BOSS_ACT.counter.hit * 60); sp.end = sp.bonk + 34;
          B.hand = [PX + sp.dx + 4, S.P.y - CAT_H * 0.55];
        }
      } break;
      case 'counter':                     // บอสตื่นโกรธ ปล่อยคลื่นสวน → เสียหัวใจ กระเด็นถอยนิด · บอสกล้วย: ท่าง้างหมัดสวนกลับ (ผู้ใช้ 29 พ.ย.)
        B.st += 1 / 60;
        {
          const bonk = sp.bonk ?? HOPE.bonk, end = sp.end ?? HOPE.counter, ban = B.kind === 'banana';
          if (sp.f === bonk) {
            recordResult(false);
            S.inv = 0; hurt(); play(ban ? 'bananaPeelHit' : 'stumpBurst'); if (ban) play('bananaSlam'); shake(ban ? 14 : 10);
            if (ban && B.hand) { fx('hit', B.hand[0], B.hand[1]); burst(B.hand[0] + S.cam, B.hand[1], 16, 'mint', 7); }
          }
          if (!S.sp) return;                 // หัวใจหมด → ฉากแพ้ (lose ล้าง S.sp แล้ว)
          if (sp.f > bonk) {
            if (ban) {                         // โดนต่อย: กระเด็นโค้งไปหลัง (ลอยขึ้นแล้วตกถึงพื้น) ไถลต่อนิดหน่อย
              const u = Math.min(1, (sp.f - bonk) / 24);
              sp.dx -= Math.max(0, 15 - (sp.f - bonk) * 0.55);
              S.P.y = G - Math.sin(u * Math.PI) * 52; S.P.vy = 0;
              if (sp.f - bonk === 24) { dust(PX + sp.dx + S.cam, G, 5); play('land'); }
            } else sp.dx -= Math.max(0, 9 - (sp.f - bonk) * 0.5);
          }
          if (sp.f >= end) { if (ban) { B.hand = null; S.P.y = G; } sp.from = sp.dx; hopeGo('back'); }
        }
        break;
      case 'back': {                       // วิ่งกลับที่เดิม (หันซ้าย) แล้วเล่นต่อ
        const k = Math.min(1, sp.f / HOPE.back);
        sp.dx = sp.from * (1 - ease01(k));
        if (sp.f % 6 === 1) dust(PLAYER_X + sp.dx + S.cam + 20, G, 2);
        if (sp.f >= HOPE.back) hopeEnd();
        break;
      }
    }
  }
  /** แตะครั้งเดียวระหว่างมินิเกม → ตัดสินทันที (ครั้งต่อไปไม่นับ) */
  function hopeTap() {
    const sp = S.sp;
    if (!sp || sp.ph !== 'aim' || sp.tap != null) return;
    sp.tap = sp.f;
    sp.res = hopeJudge(sp.f);
    if (hopeOk(sp.res)) play('hopeTap', sp.res === 'perfect'); else play('hopeMiss');
  }
  function hopeEnd() {
    const B = S.boss, ok = hopeOk(S.sp.res);
    S.sp = null; S.inv = 40;
    B.bolts = []; B.rings = []; B.rain = []; B.fogs = []; B.stars = [];
    if (ok && B.crack >= hits) { B.state = 'defeat'; B.st = 0; return; }
    B.state = 'idle'; B.st = 0; B.cycle = 0; B.x = BOSS_X;
    afterClash(B, ok);
    note(ok ? crackNote(B) : 'พลาด! เก็บดาวอีกนิดแล้วลองใหม่', ok ? 170 : 150);
  }
  return {
    start(state) { S = state; hopeStart(S.boss); },
    step(state) { S = state; hopeStep(); },
    tap(state) { S = state; hopeTap(); },
  };
}
