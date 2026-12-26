// src/town/plan/props/index.js — ภาพของประดับฉากทั้งหมด (id เดียวกับ pieces.js ชนิด d-*)
import { GRASS } from './grass.js';
import { FLOWERS } from './flowers.js';
import { WATER } from './water.js';
import { PATH } from './path.js';
import { STONES } from './stones.js';
import { FLOWERS2 } from './flowers2.js';
import { FLOOR } from './floor.js';
import { FENCES } from './fences.js';
import { WATER2 } from './water2.js';
import { CRITTERS } from './critters.js';
export const PROP_ART = { ...GRASS, ...FLOWERS, ...WATER, ...PATH, ...STONES, ...FLOWERS2, ...FLOOR, ...FENCES, ...WATER2, ...CRITTERS };
