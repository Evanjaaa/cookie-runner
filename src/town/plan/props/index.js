// src/town/plan/props/index.js — ภาพของประดับฉากทั้งหมด (id เดียวกับ pieces.js ชนิด d-*)
import { GRASS } from './grass.js';
import { FLOWERS } from './flowers.js';
import { WATER } from './water.js';
import { PATH } from './path.js';
import { STONES } from './stones.js';
export const PROP_ART = { ...GRASS, ...FLOWERS, ...WATER, ...PATH, ...STONES };
