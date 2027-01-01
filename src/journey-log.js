// src/journey-log.js
// ─────────────────────────────────────────────────────────────
// ข้อมูลผลการเล่นของโหมดผจญภัย — แยกเป็นสองก้อน
//   Stage Data     = ผลของด่านเดียว สรุปครั้งเดียวตอนผ่านเส้นชัย (stageRecord) แล้วเริ่มนับใหม่ในด่านถัดไป
//   Adventure Data = ของสะสมทั้งการผจญภัย อยู่ในเซฟ (weekly-save.js): คะแนน ปลา ดาว หัวใจ + ประวัติทุกด่าน (log)
// ทุกตัวเลขอ่านจากของจริงในเกม ไม่มีการนับซ้ำที่นี่
// ─────────────────────────────────────────────────────────────
import { LIVES } from './config.js';

/** คะแนนที่บวกเพิ่มตอนสรุปผลด่าน (หน่วยเดียวกับปลา: 1 ตัว = 1 คะแนน) — ผู้ใช้ 1 ม.ค. 2027: คะแนน = ปลาในโหล + ผ่านมินิเกม + จัดการลูกสมุนได้ · 2 ม.ค.: ลูกสมุนคิดเป็นครั้ง (มาป่วนสองรอบ จัดการได้ทั้งสองรอบ = 25 + 25) */
export const STAGE_BONUS = { mini: 100, foe: 25 };
/** ก้อนโบนัสของด่านเรียงตามที่ลอยเข้าเมฆคะแนน: [รายการ, คะแนน] · foe.beat = จัดการลูกสมุนได้กี่ครั้ง (เซฟเก่าจดเป็น true = 1 ครั้ง) */
export const bonusOf = (r) => [...(r.mini?.won ? [['mini', STAGE_BONUS.mini]] : []), ...Array.from({ length: Number(r.foe?.beat) || 0 }, () => ['foe', STAGE_BONUS.foe])];
/** คะแนนของผลหนึ่งด่าน (ใช้กับเซฟเก่าที่จดคะแนนแบบเดิมไว้ด้วย) */
export const scoreOf = (r) => bonusOf(r).reduce((n, [, p]) => n + p, r.fish);

/** ของที่ต้องจำไว้ตอนเริ่มคุมน้องได้ เพื่อคิดผลของด่านนี้ */
export const stageStart = (game) => ({ tick: game.tick, lives: game.lives, lost: 0 });

/** ดาวที่เก็บได้จริงในด่านนี้ (ด่านบอสมีการใช้ดาวปะทะ จึงบวกที่ใช้ไปกลับเข้ามา) */
export const starsEarned = (weekly) => weekly.stars - weekly.entry.stars + (weekly.spent || 0);

/** ปลา มินิเกม ลูกสมุน และคะแนนของด่านที่เพิ่งเล่น — ด่านบอสไม่มีโหล มินิเกม และลูกสมุน */
export function stageScore(game) {
  const w = game.weekly, mg = w.minigame, train = game.fish;
  const r = {
    fish: train?.count || 0,
    ...(mg ? { mini: { id: mg.id, played: mg.used, won: mg.used && starsEarned(w) > w.pickups.filter((p) => p.kind === 'star' && p.got).length } } : {}),
    ...(train ? { foe: { met: train.met, beat: train.caught } } : {}),
  };
  return { ...r, score: scoreOf(r) };
}

/** endTick = จังหวะที่แตะเส้นชัย (ช่วงเดินทางไม่นับเป็นเวลาเล่น) */
export function stageRecord(game, start, endTick = game.tick) {
  const w = game.weekly, own = game.starTray?.total ?? 0, stars = starsEarned(w);
  return {
    index: w.index,
    name: w.stage.name,
    ...stageScore(game),                             // ปลา ผลมินิเกม ผลลูกสมุน และคะแนนของด่านนี้
    stars,
    starsTotal: own,                                 // 0 = ด่านบอส ไม่มีดาวให้เก็บครบ
    livesIn: start.lives,
    lives: game.lives,
    lost: start.lost,
    time: Math.max(0, Math.round((endTick - start.tick) / 60 * 10) / 10),     // วินาทีที่เล่นจริง ไม่รวมช่วงเดินทางและตอนกดหยุด
  };
}

/** สรุปทั้งการผจญภัยจากเซฟ — ใช้ทั้งหน้าสรุปสุดท้ายและหน้าทดลอง */
export function adventureSummary(save, week) {
  const log = [...(save?.log || [])].sort((a, b) => a.index - b.index), sum = (k) => log.reduce((n, r) => n + (r[k] || 0), 0);
  return {
    boss: week.boss, rewards: week.rewards || [],
    stages: week.previewAdventure.stages.map((s, i) => ({ index: i, name: s.name, boss: !!s.boss, record: log.find((r) => r.index === i) || null })),
    score: save?.score || 0, fish: sum('fish'), stars: sum('stars'), starsLeft: save?.stars || 0,
    lives: save?.lives ?? LIVES.max, livesMax: LIVES.max, lost: sum('lost'), time: sum('time'),
  };
}

/** 95 → "1:35" · 3725 → "1:02:05" */
export function clockText(sec) {
  const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
}
