// src/town/play/source.js — ต่อหน้าเวลาเล่นเข้ากับข้อมูลจริง: น้องในห้องเลี้ยง (cats.js) + ของเล่น (wallet.js) + คะแนน (storage.js / net/cloud.js)
// หน้า play-lab.html ใช้ข้อมูลจำลองรูปเดียวกันนี้แทน (ไม่แตะของจริง)
//
// รางวัลมินิเกม = ระบบดูแลเดิม ไม่มีสกุลเงินใหม่ (ผู้ใช้ 18 ธ.ค. 2026 "ได้ EXP และค่าความสุขของลูกแมวตามคะแนน"):
//   ทุกตัวที่ลงเล่น = หายเหงา + นับช่องมินิเกมในรายการประจำวัน (cheerCat → EXP ตามรายการประจำวัน)
//   ตัวที่อยากเล่นอยู่ (ความสนุกต่ำกว่าเกณฑ์) = ดูแลแบบเล่น care 'play' ความผูกพันตามคะแนน 1–3 (+EXP ตามรายการประจำวัน) · เล่นจนพอใจแล้ว = ไม่ได้ความผูกพันเพิ่ม (กันกดรัวปั๊ม)
// คะแนนสูงสุด: เก็บในเครื่อง (cookie-runner:best:mg-<เกม>) · ล็อกอินอยู่ = ส่งขึ้นตาราง best_scores เดิม (ไม่ต้องรัน SQL ใหม่)
//   กระดานอันดับอ่านเฉพาะตอนผู้เล่นกดดูเท่านั้น (รักษาโควตา Supabase)
import { catById, care, careInfo, cheerCat, dayChecklist } from '../../cats.js';
import { ownsToy } from '../../cats.js';
import { loadBest, saveBest } from '../../storage.js';
import { pushScore, fetchLeaderboard } from '../../net/cloud.js';
import { wallet } from '../wallet.js';
import { kitLook } from '../home-cats.js';

export const stageOf = (game) => `mg-${game}`;
/** คะแนนแบ่งขั้นความผูกพันของแต่ละเกม [ได้ 2, ได้ 3] */
const AFF_AT = { peek: [150, 300], melody: [70, 90], claw: [1, 1] };   // ดนตรี: ความแม่นยำ % · คีบของ: score ต่อตัว = 1 ทำเควสสำเร็จ (ได้ 3) · 0 ไม่สำเร็จ (ปลอบใจ 1)

export function townSource(kits) {
  const real = (k) => (k.cat.demoLv ? null : catById(k.cat.id));
  const byId = (id) => kits().find((k) => k.cat.id === id);
  return {
    cats: () => kits().map((k) => ({ id: k.cat.id, name: k.name, look: kitLook(k.cat), demo: !!k.cat.demoLv })),
    /** ภารกิจวันนี้ "เล่นมินิเกม" ของน้องตัวนี้ทำแล้วหรือยัง (ช่องจอยเกมบนการ์ดหน้าเข้าเกม · นับจาก cheerCat ตอนจบเกม) */
    gameToday: (id) => { const k = byId(id), cat = k && real(k); return !!cat && (dayChecklist(cat).rows.find((r) => r.key === 'game')?.done || 0) >= 1; },
    owns: (toy) => toy === 'yarn' || (wallet().bag[toy] || 0) > 0 || ownsToy(toy),
    best: (game) => loadBest(stageOf(game)),
    /** บันทึกคะแนน → true = สถิติใหม่ */
    saveBest(game, score) {
      const old = loadBest(stageOf(game));
      if (score <= old) return false;
      saveBest(stageOf(game), score);
      if (wallet().mode === 'server') pushScore(stageOf(game), score, 0);
      return true;
    },
    /** กระดานอันดับ: null = ต้องเข้าสู่ระบบก่อน */
    rank: async (game) => (wallet().mode === 'server' ? fetchLeaderboard(stageOf(game), 20) : null),
    /** ให้รางวัลน้องที่ลงเล่น → [{ id, aff, exp, full }] (full = วันนี้เล่นจนพอใจแล้ว) · score = คะแนน (คีบของ: จำนวนเควสที่สำเร็จของตัวนั้น) */
    reward(game, ids, score, per = null) {
      const [a2, a3] = AFF_AT[game] || [Infinity, Infinity];
      return ids.map((id) => {
        const k = byId(id), cat = k && real(k);
        if (!cat) return { id, aff: 0, exp: 0, demo: true };
        const s = per ? per[id] ?? 0 : score, e0 = cat.exp || 0;
        cheerCat(id);
        const exp = () => Math.max(0, (catById(id)?.exp || 0) - e0);
        if (!careInfo(cat, 'play').wants) return { id, aff: 0, exp: exp(), full: true };
        const r = care(id, 'play', { aff: s >= a3 ? 3 : s >= a2 ? 2 : 1 });
        return { id, aff: r?.aff || 0, exp: exp(), grew: !!r?.grew };
      });
    },
  };
}
