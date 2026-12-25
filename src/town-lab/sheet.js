// src/town-lab/sheet.js — แผ่นรวมชิ้น: ของทุกชนิดอย่างละหนึ่ง วางห่างกันมาก ๆ นอกเมือง (ไม่เห็นกัน ถ่ายภาพได้ทีละชิ้น)
import { TYPES, PIECES, WORLD_W } from '../town/plan/pieces.js';
const GAP = 4000;
export const sheetX = (t) => WORLD_W + 6000 + TYPES.indexOf(t) * GAP;
export const SHEET = { v: 1, id: 'sheet', name: 'แผ่นรวมชิ้น', items: TYPES.map((t) => ({ t, x: sheetX(t), ...(PIECES[t].n && { n: PIECES[t].n[1] }) })) };
