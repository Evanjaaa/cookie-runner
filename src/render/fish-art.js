/** ภาพของระบบโหลเก็บปลาทั้งชุด (ไฟล์ SVG ของผู้ใช้ใน ./fish-art/) — เตรียมครั้งเดียวก่อนเริ่มวิ่ง */
import { getFishSkin } from '../weekly-save.js';
import { loadFishSkin } from './gold-fish.js';
import { loadJars } from './fish-jar.js';
import { loadBags } from './fish-bag.js';
import { loadPuffer } from './puffer.js';
import { loadThief } from './fish-thief.js';
import { loadYarn } from './yarn.js';
import { loadTraps } from './blossom-trap.js';

let loading = null;
export const loadFishArt = () => (loading ??= Promise.all([loadFishSkin(getFishSkin()), loadJars(), loadPuffer(), loadThief(), loadBags(), loadYarn(), loadTraps()]).catch((e) => { loading = null; throw e; }));
