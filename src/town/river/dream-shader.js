// src/town/river/dream-shader.js — โปรแกรมการ์ดจอของ "แม่น้ำในฝัน" (dream.js) · คลื่น/ก้นน้ำ/ตารางใช้ของ water.js ทั้งหมด เปลี่ยนแค่วิธีระบาย
//   โปร่งตรงที่สะท้อน: ใต้ผืนนี้คือภาพสะท้อนของเมืองที่ dream.js วาดไว้ก่อน — คลื่นตรงไหนเอียงหาเรา ตรงนั้นเห็นก้นน้ำ เอียงออก = เห็นเงาสะท้อน
import { BED_W } from './bed.js';
const f = (n) => n.toFixed(4);
/** แรงของคลื่นที่ถูกกวน (เรือ เป็ด ของลอยน้ำ) ที่ตาเห็น — ผู้ใช้ 31 ธ.ค.: "น้ำกระเพื่อมเยอะไป เอาเหมือนแบบเก่า" · วัดแล้วค่านี้ไหวไม่เกินน้ำแบบเดิม ห้ามเพิ่ม */
const CALM = 0.78;
export const DREAM_NAMES = ['H', 'C', 'B', 'vp', 'win', 'grid', 'gaps', 'box', 't', 'cs', 'cd', 'cc', 'cr', 'cw', 'cl', 'cm', 'cg', 'sky', 'amt', 'dusk', 'pool'];
export const dreamFS = (SL) => `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D H, C, B; uniform vec2 vp; uniform vec4 win, grid, gaps, box, amt; uniform vec3 sky; uniform float t, dusk, pool;
uniform vec3 cs, cd, cc, cr, cw, cl, cm, cg;   // cs ตื้น · cd ลึก · cc ลายแสง · cr ฟ้าในน้ำ · cw เงาคันหิน · cl ทางแสงแดด/จันทร์ · cm ไอหมอก · cg น้ำเรืองแสงกลางคืน · sky = x ดวงบนฟ้า, แรง, กลางคืน · amt = สะท้อน, ลายแสง, ประกาย, รุ้ง
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// ประกายวิบวับ: ช่องละดวง ติด ๆ ดับ ๆ คนละจังหวะ · ดวงกลม + แฉกบาง
vec2 glint(vec2 p, vec2 cell, float rate) {
  vec2 g = p / cell, id = floor(g); float a = hash(id), b = hash(id + 17.3);
  vec2 q = abs(fract(g) - vec2(0.3 + 0.4 * a, 0.34 + 0.32 * b)) * cell;
  float tw = pow(max(0.0, sin(t * (0.7 + a * 1.3) * rate + b * 41.0)), 9.0), big = 0.45 + 0.55 * hash(id + 5.1);
  float v = exp(-dot(q, q) * 0.95 / big) * 1.3 + 0.95 * (exp(-q.x * 0.40 / big - q.y * 2.6) + exp(-q.y * 0.56 / big - q.x * 2.6));
  return vec2(tw * v, a);
}
void main() {
  vec2 uv = vec2(gl_FragCoord.x / vp.x, 1.0 - gl_FragCoord.y / vp.y), p = win.xy + uv * win.zw, w = vec2(p.x, p.y / box.w);
  vec2 hs = (texture2D(H, (p - grid.xy) / grid.zw).rg - 0.50196) * ${f(SL * 2)}; float ls = length(hs); hs *= ${f(CALM)} / (1.0 + ls * 0.55);
  // ลมบนผิวน้ำ: คลื่นยาวช้า → สั้นถี่
  float a = cos(w.x * 0.0185 + w.y * 0.031 + t * 0.80), b = cos(w.x * 0.043 - w.y * 0.029 - t * 1.15), c = cos(w.x * -0.081 + w.y * 0.067 + t * 1.75), d = cos(w.x * 0.139 + w.y * 0.105 - t * 2.5);
  vec2 s = hs + vec2(a * 0.10 + b * 0.09 - c * 0.06 + d * 0.02, a * 0.10 - b * 0.07 + c * 0.06 + d * 0.03);
  float tilt = s.y * 0.75 - s.x * 0.55, gap = max(step(gaps.x, p.x) * step(p.x, gaps.y), step(gaps.z, p.x) * step(p.x, gaps.w)),
    under = max(smoothstep(gaps.x - 6.0, gaps.x + 40.0, p.x) * (1.0 - smoothstep(gaps.y - 40.0, gaps.y + 6.0, p.x)), smoothstep(gaps.z - 6.0, gaps.z + 40.0, p.x) * (1.0 - smoothstep(gaps.w - 40.0, gaps.w + 6.0, p.x)));   // ใต้สะพาน/ท่าเรือ (ขอบไล่นุ่ม ไม่มีรอยต่อ)
  float far = clamp((box.z - p.y) / (box.z - box.y), 0.0, 1.0), up = clamp((box.y - p.y) / 60.0, 0.0, 1.0);
  // ลายแสงใต้น้ำ: เส้นบางถักกัน แยกเหลือบแดง-เขียว-น้ำเงินเหมือนแสงผ่านแก้ว · เข้มเป็นหย่อม ไม่ทั่วทั้งผืน
  vec2 q = (w + s * 20.0 - hs * 9.0 - vec2(t * 5.0, 0.0)) / 150.0, r2 = q * 0.86 + vec2(0.37 - t * 0.020, 0.16 + t * 0.022), sp = vec2(0.011, 0.007);
  float m = texture2D(C, q + t * vec2(0.024, 0.017)).r; vec3 n = vec3(texture2D(C, r2 - sp).r, texture2D(C, r2).r, texture2D(C, r2 + sp).r);
  vec3 net = min(vec3(m), n) * 0.84 + max(vec3(m), n) * 0.16, li = smoothstep(0.30, 0.80, net);
  float patchy = 0.62 + 0.38 * cos(w.x * 0.0071 + t * 0.10) * cos(w.x * 0.0033 - w.y * 0.012 - t * 0.07);
  li = (li * li * 0.86 + net * 0.10 - 0.03) * patchy * amt.y;
  // ก้นน้ำหักเหตามคลื่น → น้ำตื้นใส → น้ำลึกสีเข้มนุ่ม
  vec3 bed = texture2D(B, vec2((p.x + s.x * 9.0) / ${f(BED_W)}, clamp((p.y - box.x + s.y * 4.0) / (box.z - box.x), 0.01, 0.99))).rgb; bed = mix(bed, vec3(0.94, 0.95, 1.0) - 0.08 * far, pool);   // pool = อ่างน้ำพุ ก้นเรียบ ไม่มีตลิ่ง
  float deep = 0.20 + 0.42 * smoothstep(0.0, 1.0, far) + 0.20 * up + (a * 0.6 + b * 0.4) * 0.035;
  vec3 col = mix(bed * cs, cd, deep) * (1.0 + clamp(tilt, -0.4, 0.4) * 0.26) + li * cc * (1.0 - 0.45 * far);   // ลอนคลื่น: ด้านรับแสงสว่าง ท้องคลื่นเข้ม
  col = mix(col, cr, 0.06 + 0.10 * far + max(0.0, -s.y) * 0.22);
  // เหลือบรุ้งพาสเทลตามความเอียงของผิวน้ำ (เปลือกมุก)
  vec3 op = 0.5 + 0.5 * cos(6.2832 * (tilt * 0.62 + p.x * 0.0013 + far * 0.30 + t * 0.018 + vec3(0.0, 0.33, 0.67)));
  col += (op - 0.5) * amt.w * (0.55 + 0.45 * far) * (1.0 - 0.65 * max(under, up));
  // เงาคันหินริมตลิ่ง
  float wall = (1.0 - gap) * (1.0 - pool) * (1.0 - smoothstep(0.0, 9.0, p.y - box.y + s.y * 8.0 + s.x * 3.0));
  col = mix(col, cw, wall * 0.40);
  // ทางแสงใต้ดวงอาทิตย์/จันทร์
  float u = (p.x - sky.x + s.x * 40.0) / (70.0 + 110.0 * (1.0 - far)), path = exp(-u * u) * sky.y, crest = smoothstep(0.10, 0.42, tilt + (m - 0.45) * 0.35);
  col += cl * path * (0.10 + 0.42 * crest);
  // สันคลื่นรับแสง: เส้นบางเฉพาะยอด
  float spec = smoothstep(0.20, 0.50, tilt + (m - 0.42) * 0.42) * (0.42 + 0.5 * path); col = mix(col, mix(vec3(1.0), cl, 0.35), spec * 0.62);
  // ริ้วแสงบนผิวน้ำ: เส้นบางนอนตามแนวน้ำ ขาดเป็นท่อน ๆ เลื้อยตามคลื่น
  float lane = 0.5 + 0.5 * sin(w.y * 0.23 + a * 1.5 + b * 1.2 + c * 0.7 + s.y * 5.0 + m * 2.2 - t * 0.35), rib = pow(lane, 16.0) * smoothstep(0.34, 0.62, texture2D(C, vec2(w.x / 420.0 - t * 0.011, w.y / 210.0 + t * 0.009)).r);
  col += mix(vec3(1.0), cl, 0.4) * rib * (0.20 + 0.42 * path) * (1.0 - 0.45 * up); float shine = rib * 0.5;
  // ไอหมอกบางริมฝั่งไกล
  float fog = texture2D(C, vec2(w.x / 1500.0 + t * 0.004, w.y / 900.0 + 0.3)).r, mist = far * far * (0.25 + 0.75 * fog) * (1.0 - gap) * (1.0 - pool);
  // กลางคืน: น้ำที่ถูกกวนเรืองแสงฟ้าอมเขียว + จุดแสงเล็ก ๆ ในน้ำ
  float glow = (smoothstep(0.16, 0.95, ls) * (0.20 + 0.34 * crest) + max(0.0, net.g - 0.42) * 0.55 * patchy) * sky.z; col += cg * glow;
  // สะท้อน: ไกลมาก ใกล้ตาน้อย (มองเฉียงขึ้น) · ขาดเป็นช่วงตามคลื่น · ใต้สะพาน/ท่าเรือไม่มี
  float rr = (0.24 + 0.44 * far) * (0.80 + (a * 0.35 + b * 0.35 - c * 0.45 + d * 0.3) * 0.30 - tilt * 0.60) * amt.x * step(box.y, p.y) * (1.0 - wall * 0.35) * mix(1.0, 0.75 * smoothstep(box.y, box.y + 20.0, p.y), max(under, gap));
  rr = clamp(rr, 0.0, 0.8) * (1.0 - clamp(max(max(li.r, li.g), li.b) * 0.7 + spec * 0.6 + shine, 0.0, 0.8));
  col = mix(col, cm, clamp(mist * dusk, 0.0, 0.6)); rr *= 1.0 - clamp(mist * dusk, 0.0, 0.5);
  // ประกาย
  vec2 g1 = glint(p + s * 2.0, vec2(37.0, 15.0), 1.0), g2 = glint(p + vec2(11.0, 6.0), vec2(23.0, 11.0), 1.5);
  float tw = clamp((g1.x * (0.62 + path) + g2.x * (0.16 + 1.3 * path)) * amt.z * (1.0 - 0.6 * up), 0.0, 1.0);
  vec3 tint = mix(vec3(1.0), 0.72 + 0.28 * cos(6.2832 * (g1.y + vec3(0.0, 0.33, 0.67))), 0.35);
  col = mix(col, tint, tw); rr *= 1.0 - tw;
  float k = 1.0 - rr; gl_FragColor = vec4(clamp(col, 0.0, 1.0) * k, k);
}`;
