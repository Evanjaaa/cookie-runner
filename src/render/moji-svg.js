// src/render/moji-svg.js
// ─────────────────────────────────────────────────────────────
// อ่านไฟล์ลายเส้นใหม่จากนักวาด (โมจิ) — src/render/cat2/cat-orange-front.svg
// ใช้ร่วมกันสองที่:
//   • cat-moji.js — วาดตามไฟล์ตรง ๆ (ตัวเทียบ/เป้าหมายใน cat-lab)
//   • cat2.js     — "สไตล์โมจิ": ตัววาดเดิมยืมชั้นรายละเอียด (ลาย หูใน แก้ม พุง ตา อุ้งเท้า) จากไฟล์นี้
//
// ไฟล์จาก Illustrator ต่างจากไฟล์เดิม (Figma) ตรงที่:
//   • สีอยู่ในคลาส CSS (.cls-N) ไม่ได้อยู่ใน attribute · หน้ากากอยู่ในคลาส
//   • เส้นใช้คำสั่งสัมพัทธ์ตัวเล็ก + ตัวเลขติดกัน ("-1.6.2") · สีไล่มีจุดโฟกัส (fx, fy) และรับค่าต่อกันผ่าน xlink:href
//   • พิกัดเลื่อนจากไฟล์เดิม (−88, −40.449) — อ่านแล้วเลื่อนกลับ ให้ตรงกับไฟล์เดิม (กลางตัว x 300 · เท้า y 648)
//   • หัวไฟล์ที่ได้มามีไบต์เสียก่อน <svg — ตัดทิ้งตอนอ่าน (ไม่แก้ไฟล์ของนักวาด)
// ─────────────────────────────────────────────────────────────
// ด้านหน้า V.3 ของโมจิ (ผู้ใช้ 19 ธ.ค. · public/cat-orange-front V.3.svg) แทนไฟล์เดิม cat-orange-front.svg — แก้ 2 อย่าง:
//   • ไหล่/แขน: ขอบบนลำตัวลาดต่อเนียนเข้าแขน · แขนวาดใหม่ (สีไล่แขนส่งมาแบบกระจายเป็นชั้น — mojiFront แปลงกลับเป็นสีไล่วงกลม)
//   • นัยตา (reflection): ขาว → ใส แทนขาว → น้ำตาลเข้ม (เปลี่ยนสีตาเป็นโทนสว่างแล้วไม่มีเงาเข้มปน) — ทุกไฟล์ใช้แบบใหม่ (REFLECT_STOPS)
//   ชิ้นอื่น (หัว หู ขา หน้า) ทรงเดิมทุกจุด · ไฟล์เลื่อนจากไฟล์เดิม 36.859 ทางซ้าย (มีหาง) แบบ V.2 · สีเขียนใน style="" (ไม่ใช้คลาส) · ขวามี Exploded View (ไม่อ่าน)
import MOJI_SVG from './cat2/cat-orange-front-v3.svg?raw';
// มุมเฉียง V.3 (ผู้ใช้ 19 ธ.ค. · public/cat-orange-perspective V.3.svg) แทนไฟล์เดิม — ใช้ตอนน้องหันข้าง (เดิน/ยืนนิ่งในเมือง)
//   ไฟล์ส่งมากลับซ้าย-ขวาจากไฟล์เดิม (หันไปอีกทาง · พิกัดทุกจุด = 1491.267 − x ของเดิม) → อ่านแบบกลับด้าน (flip) ให้ตรงไฟล์เดิม ระบบมุมเฉียงเดิมใช้ต่อได้
//   ที่วาดใหม่: แขนข้างไกล (arm-right) · อุ้งเท้าหลังเป็นชิ้นเดียว (cream-paw_2/_3 ไม่มีเส้นตัด) · ลายข้างลำตัวเลื่อนนิด
import MOJI_Q3_SVG from './cat2/cat-orange-perspective-v3.svg?raw';
import MOJI_EMO_SVG from './cat2/cat-orange-emotion.svg?raw';
import MOJI_EMO2_SVG from './cat2/cat-orange-emotion-2.svg?raw';
// ชุดปากใหม่ (ผู้ใช้ 19 ธ.ค. · public/cat-orange-emotion V.3(2).svg): ปรับสีปาก · ปากหาวทรงใหม่ + จมูกยกตอนหาว (nose-2 ในกลุ่มปากหาว) · ลิ้นใหม่ — ไม่มีตา
import MOJI_EMO3_SVG from './cat2/cat-orange-emotion-v3-2.svg?raw';
// ชุดหน้า V.6 (ผู้ใช้ 20 ธ.ค. · public/cat-orange-emotion V.6.svg): ปรับสีทุกตา/ปาก (ทรงเดิม) + ตาหัวใจเต็มดวง (eye-heart · ตาใหม่สำหรับอารมณ์ตอบสนอง)
//   ตา: หัวใจเต็มดวง/ประกาย/ตกใจ/ปรือ/น้ำตา/ขยิบ · ปาก: แลบลิ้นซน/ตกใจ/หิว/หาว/เศร้า/ยิ้ม/อ้า/ปิด — ไม่มีตาเปิด/ตาปิด/มึน/เจ็บ/เจ้าเล่ห์ (ใช้ของเดิม)
import MOJI_EMO6_SVG from './cat2/cat-orange-emotion-v6.svg?raw';
import MOJI_EMO7_SVG from './cat2/cat-orange-emotion-v7.svg?raw';
// ตาครึ่งดวงทรงใหม่ V.8 (คุณโมจิ · ผู้ใช้ 22 ธ.ค. · public/cat-orange-emotion V.8.svg) — สำเนานี้เอาชุดแยกชิ้นใต้หน้า (eyelid-half-closed-2/-3 · ภาพซ้ำ) ออกให้ไฟล์เล็กลง
import MOJI_EMO8_SVG from './cat2/cat-orange-emotion-v8.svg?raw';
// ปากเบ้ V.9 (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-orange-emotion V.9.svg) — แก้จุดเดียว: สีเส้นขอบปาก น้ำตาลเข้ม → ชมพูหม่น (ทรงเดิม) · สำเนาเก็บเฉพาะหัว จมูก ปาก
import MOJI_EMO9_SVG from './cat2/cat-orange-emotion-v9.svg?raw';
// ชุดหน้ามุมเฉียง V.2 (คุณโมจิ · ผู้ใช้ 22 ธ.ค. · public/cat-orange-emotion-perspective V.2.svg): ตา 12 แบบ × ปาก 11 แบบ — ใช้ตอนวิ่ง/กระโดด/ยืนหันข้าง (sideHeadOps ใน cat2.js)
//   สำเนานี้เก็บเฉพาะหัวที่หันขวาจอ (cat-head-left) ตัดหัวหันซ้ายที่เป็นภาพกลับด้านออก — ไฟล์เล็กลง อ่านเร็วขึ้น
// ด้านหลังแบบใหม่ V.2 (คุณโมจิ · ผู้ใช้ 22 ธ.ค. "สามารถเอาไปใส่ในเกมได้เลย"): ลายหลังหัวสามขีด · ไหล่ลาดต่อแขน · สะโพกเรืองครีม · หางอยู่หน้าตัว · ไม่มีหนวด
import MOJI_BACK2_SVG from './cat2/cat-orange-back-v2.svg?raw';
import MOJI_EMOQ_SVG from './cat2/cat-orange-emotion-perspective-v2.svg?raw';
// มุมเฉียง V.3 (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-orange-emotion-perspective V.3.svg): ปากเบ้แก้สีขอบ (อ่านแบบกลับด้าน · สำเนาเก็บเฉพาะปาก — ตาใช้ V.4)
import MOJI_EMOQ3_SVG from './cat2/cat-orange-emotion-perspective-v3.svg?raw';
// มุมเฉียง V.4 (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-orange-emotion-perspective V.4.svg): ตาครึ่งดวง เปลือกตาเข้ารูปกับเบ้าหน้า · สำเนาเก็บเฉพาะตาของหัวหันขวาจอ
import MOJI_EMOQ4_SVG from './cat2/cat-orange-emotion-perspective-v4.svg?raw';
// มุมเฉียง V.6 (คุณโมจิ · ผู้ใช้ 25 ธ.ค. · public/cat-orange-emotion-perspective V.6.svg): ปากวาดใหม่ 4 แบบ (งอน · แลบลิ้น · เจ้าเล่ห์ · หิว) — หัว ตา จมูก แก้ม ตรงกับชุดเดิมทุกจุด
//   ปากหันซ้ายกับหันขวาเป็นคนละภาพ (ลิ้น น้ำลาย รอยมุมปากอยู่ฝั่งเดิมบนจอ) → สำเนาเก็บปากทั้งสองหัว · emoQ6 = หันขวาจอ · emoQ6L = หันซ้ายจอ (อ่านกลับด้าน เพราะตอนวาดผ้าใบกลับด้านอยู่)
import MOJI_EMOQ6_SVG from './cat2/cat-orange-emotion-perspective-v6.svg?raw';
import MOJI_LOAF_SVG from './cat2/cat-orange-loaf.svg?raw';
// ท่าวิ่ง 4 จังหวะของโมจิ (ผู้ใช้ 28 พ.ย.) — ไฟล์เดียว 4 กลุ่ม cat-orange-run-1 … 4 วางเรียงบนกระดาษ · เท้าทุกจังหวะอยู่ที่ y 1545
import MOJI_RUN_SVG from './cat2/cat-orange-run-1-4.svg?raw';
// V.3 (คุณโมจิ · ผู้ใช้ 26 ธ.ค. "เปลี่ยนแค่ค่าสีตัวทั้งหมดและค่าเส้นขอบตัด · น้องแมวส้ม"): โครง ชื่อชิ้น พิกัดเท่าเดิม · เนื้อตัว/แขน/ขาเป็นภาพไล่สีฝังในไฟล์ · เส้นขอบบางลงและปลายจาง
//   ใช้กับน้องส้มเท่านั้น (run1–4) · น้องขาวเปลี่ยนสีจากไฟล์เดิม (runOld1–4) สีขนจึงคงเดิม
import MOJI_RUN3_SVG from './cat2/cat-orange-run-1-4-v3.svg?raw';
// ท่าลอยฟ้าใหม่ของโมจิ (ผู้ใช้ 29 พ.ย. · public/cat-orange-float.svg) — ทั้งตัวในไฟล์เดียว ไม่มีกลุ่มราก (ชิ้นอยู่ใต้ <svg> ตรง ๆ)
import MOJI_FLOAT_SVG from './cat2/cat-orange-float.svg?raw';
// ท่ากระโดดชั้นแรกของโมจิ (ผู้ใช้ 29 พ.ย. · public/cat-orange-jump.svg) — ไฟล์เดียว 4 กลุ่ม cat-orange-jump-1 … 4 เรียงบนกระดาษ · เท้าทุกจังหวะอยู่ที่ y 1072
import MOJI_JUMP_SVG from './cat2/cat-orange-jump.svg?raw';
// V.2 (คุณโมจิ · ผู้ใช้ 26 ธ.ค. "ปรับสีตัวและสีขอบตัดของท่ากระโดด เหมือนท่าวิ่ง"): ใช้กับน้องส้ม (jump1–4) · น้องขาวเปลี่ยนสีจากไฟล์เดิม (jumpOld1–4)
//   ตำแหน่งเท่าไฟล์เดิม ยกเว้นจังหวะ 4 ที่ทั้งตัวเลื่อนบนกระดาษไป (+14.65, −4.9) → หักคืนตรง ox/oy
import MOJI_JUMP2_SVG from './cat2/cat-orange-jump-v2.svg?raw';
// ท่ากระโดดชั้นสอง (ตีลังกา) ของโมจิ (ผู้ใช้ 29 พ.ย. · public/cat-orange-double-jump.svg) — 3 กลุ่ม cat-orange-double-jump-1 … 3 · ขนาดเดียวกับไฟล์กระโดด
import MOJI_DJUMP_SVG from './cat2/cat-orange-double-jump.svg?raw';
// V.2 (คุณโมจิ · ผู้ใช้ 27 ธ.ค. "เปลี่ยนค่าสีเส้นขอบตัดของน้องส้มเหมือนเดิม เป็นท่าดับเบิ้ลจัมป์"): สี/เส้นเข้าชุดกับวิ่ง V.3 + กระโดด V.2 · น้องส้มเท่านั้น (djump1–3) · น้องขาวเปลี่ยนสีจากไฟล์เดิม (djumpOld1–3)
//   ทรงเท่าไฟล์เดิมทุกจุด แค่วางคนละที่บนกระดาษ (วัดจากจุดเริ่มเส้น 45–93 เส้นต่อจังหวะ)
import MOJI_DJUMP2_SVG from './cat2/cat-orange-double-jump-v2.svg?raw';
// ด้านหน้า V.2 ของโมจิ (ผู้ใช้ 29 พ.ย. · public/cat-orange-front V.2.svg) — ใช้เฉพาะกลุ่ม tail (หางใหม่ทุกท่า) · ชิ้นอื่นเหมือนไฟล์ด้านหน้าเดิม
//   ไฟล์กว้างขึ้นทางซ้าย 36.859 (หางยื่นออกซ้าย) ชิ้นอื่นพิกัดตรงกับไฟล์เดิมหลังเลื่อนเท่านี้ (วัดจากจุดแรกของ torso/head/arm/leg)
import MOJI_FRONT2_SVG from './cat2/cat-orange-front-v2.svg?raw';
// ท่านั่งใหม่ของโมจิ (ผู้ใช้ 19 ธ.ค. · public/cat-orange-sitting(2).svg [ลายบนแขน + อุ้งเท้าหน้าละมุน · กระดาษ 550 × 704] · public/cat-orange-happy-swaying.svg) — ไฟล์มีสองรุ่นซ้อนกัน อ่านเฉพาะรุ่น FINAL
//   sit = นั่งเฉย ๆ (นั่ง/พักในเมือง หน้าแรก) · sway = นั่งกอดอุ้งเท้าไขว้ (ท่านั่งโยกเยก) · หัวในไฟล์ = หัวแบบด้านหน้า (ตัววาดวางหัวของตัวเองทับ)
import MOJI_SIT_SVG from './cat2/cat-orange-sitting.svg?raw';
import MOJI_SWAY_SVG from './cat2/cat-orange-happy-swaying.svg?raw';
// ท่าเลียอุ้งเท้าของโมจิ (ผู้ใช้ 19 ธ.ค. · public/cat-orange-paw-licking.svg) — นั่งแบบไฟล์ท่านั่ง ยกอุ้งเท้าซ้ายจอขึ้นที่คาง หัวเอียง (ตาหลับ ลิ้นแลบ)
import MOJI_LICK_SVG from './cat2/cat-orange-paw-licking.svg?raw';
// ท่าโบกมือ (คุณโมจิ · ผู้ใช้ 19 ธ.ค.): ยืนกางขา ยกแขนขวา (ฝั่งขวาจอ) โบก — สำเนาจาก public/cat-orange-wave.svg
import MOJI_WAVE_SVG from './cat2/cat-orange-wave.svg?raw';
// ท่ารับหัวใจ (คุณโมจิ · ผู้ใช้ 20 ธ.ค. · public/cat-orange-receiving-heart.svg): สองท่าหลัก — อ้ารับ (V.2_FAINAL…heart) · กอดหัวใจ (…heart-2 หางเป็นรูปหัวใจ)
//   + กลุ่ม Element (หัวใจลอยขอบเบลอ · หัวใจใหญ่ · แขน/หางสำรอง) · หัวใจเบลอ/แสงบนหัวใจ/อุ้งเท้าเป็นภาพ PNG ฝังในไฟล์ (<image>)
import MOJI_HEART_SVG from './cat2/cat-orange-receiving-heart.svg?raw';

// แมวขาวมณีตัวใหม่ (คุณโมจิ · ผู้ใช้ 22 ธ.ค. — แทนน้องไข่มุก): หน้า/หลัง/มุมเฉียง · ทรงตัวเดียวกับน้องส้ม ต่างที่สี หู ตา
//   ไฟล์มุมเฉียงชื่อ orange ในต้นฉบับ (พิมพ์ผิด) — หันซ้ายจอแบบไฟล์น้องส้ม V.3
import MANEE_SVG from './cat2/cat-khaomanee-front.svg?raw';
import MANEE_BACK_SVG from './cat2/cat-khaomanee-back.svg?raw';
import MANEE_Q3_SVG from './cat2/cat-khaomanee-perspective.svg?raw';
// ชุดหน้าตรงของแมวขาวมณี (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-White-Khaomanee-emotion.svg): ตา 11 แบบ × ปาก 11 แบบ (ตาสองสี + ขนตาของแมวขาวเอง) — สำเนาตัดชุดแยกชิ้นข้างนอกหน้าออก
import MANEE_EMO_SVG from './cat2/cat-khaomanee-emotion.svg?raw';
// ชุดหน้าตรง V.2 (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-White-Khaomanee-emotion V.2.svg): ตาหัวใจแบบมีวงตา + แก้มฟุ้งแบบใหม่ — สำเนาเก็บเฉพาะตา (แก้มในไฟล์เป็นภาพเบลอ วัดค่าไปทำเป็นสีไล่ BLUSH ใน cat2.js)
import MANEE_EMO2_SVG from './cat2/cat-khaomanee-emotion-v2.svg?raw';
// ชุดหน้าหันข้างของแมวขาว (คุณโมจิ · ผู้ใช้ 23 ธ.ค. · public/cat-White-Khaomanee-emotion-perspective.svg): ตา 12 แบบ × ปาก 11 แบบ
//   หัวหันซ้ายกับหันขวาในไฟล์ = ภาพกลับด้านกันพอดี ต่างแค่สีวงตา (เทียบพิกเซลแล้ว) → สำเนาเก็บหัวเดียว (หันขวาจอ) สลับสีวงตาตอนหันซ้าย (maneeQ ใน cat2.js)
import MANEE_EMOQ_SVG from './cat2/cat-khaomanee-emotion-perspective.svg?raw';
// หันข้างของแมวขาว V.2 (คุณโมจิ · ผู้ใช้ 25 ธ.ค. · public/cat-White-Khaomanee-emotion-perspective V.2.svg): ปากใหม่ 4 แบบ คนละภาพซ้าย/ขวา แบบเดียวกับน้องส้ม V.6
import MANEE_EMOQ2_SVG from './cat2/cat-khaomanee-emotion-perspective-v2.svg?raw';
// ท่าวิ่ง 4 จังหวะของแมวขาวเอง V.3 (คุณโมจิ · ผู้ใช้ 27 ธ.ค. "สีตัวทั้งหมดของน้องขาวมณีและเส้นขอบตัด ท่าวิ่ง 1–4 เอาไปใช้ได้เลย" · public/cat-White-khaomanee-run-1-4-V.3.svg)
//   ทรงเท่าท่าวิ่งน้องส้ม V.3 ทุกจุด เลื่อน (−419.967, −1019.827) · ชื่อกลุ่มในไฟล์ยังเป็น cat-orange-run-N · ตา/ปากอยู่นอกกลุ่ม face (ย้ายเข้าใน cat2.js maneeRunHead)
import MANEE_RUN_SVG from './cat2/cat-khaomanee-run-1-4-v3.svg?raw';
// กระโดด 4 จังหวะ + ตีลังกา 3 ภาพ ของแมวขาวเอง (คุณโมจิ · ผู้ใช้ 27 ธ.ค. "เปลี่ยนค่าลายเส้นและขอบตัดเหมือนเดิม" · public/cat-White-khaomanee-jump.svg · …-double jump.svg)
//   ทรงเท่าไฟล์น้องส้ม V.2 ทุกจุด แค่วางคนละที่บนกระดาษ (วัดจากจุดเริ่มเส้นลำตัว/แขน/ขา/หาง) · ชื่อกลุ่มในไฟล์ยังเป็น cat-orange-…
import MANEE_JUMP_SVG from './cat2/cat-khaomanee-jump.svg?raw';
import MANEE_DJUMP_SVG from './cat2/cat-khaomanee-double-jump.svg?raw';
// ท่าลอยฟ้าของแมวขาวเอง (คุณโมจิ · ผู้ใช้ 27 ธ.ค. "ใช้ค่าสีใหม่และหน้าตาเหมือนในไฟล์" · public/cat-White-khaomanee-float(1).svg)
import MANEE_FLOAT_SVG from './cat2/cat-khaomanee-float.svg?raw';
// ท่าโบกมือ จังหวะมือลงล่าง (คุณโมจิ · ผู้ใช้ 27 ธ.ค. · public/cat-orange-wave V.2.svg): ใช้เฉพาะแขนขวาที่วาดใหม่ (ตัวเดียวกับหน้าตรง)
import MOJI_WAVE2_SVG from './cat2/cat-orange-wave-v2.svg?raw';
// ท่านั่งโยกเยกแบบใหม่ (คุณโมจิ · ผู้ใช้ 27 ธ.ค. · public/cat-orange-happy-swaying V.2.svg): นั่งยื่นเท้าเห็นอุ้งชมพู มือวางพื้น
//   V.5 (ผู้ใช้ 1 ม.ค. "เอาอันนี้เป็นอันใหม่ใช้เป็นอันนี้แทน") แทน V.2: แขน/ขา/อุ้งเท้าวาดใหม่ เส้นรอบแขนเต็มเส้น · ตัดหัวที่ไม่ได้ใช้ออก
import MOJI_SWAY2_SVG from './cat2/cat-orange-happy-swaying-v5.svg?raw';
// ท่านั่งทั้งชุดของแมวขาวมณีเอง (คุณโมจิ · ผู้ใช้ 1 ม.ค.): สีตัวของน้องเอง ไหล่เล็กกว่าน้องส้ม (ตัวเมีย) · ตัดหัวที่ไม่ได้ใช้ออก (หัวของตัววาด)
import MANEE_SIT_SVG from './cat2/cat-khaomanee-sitting.svg?raw';
import MANEE_LICK_SVG from './cat2/cat-khaomanee-paw-licking.svg?raw';
import MANEE_SWAY_SVG from './cat2/cat-khaomanee-happy-swaying.svg?raw';
import MANEE_LOAF_SVG from './cat2/cat-khaomanee-loaf.svg?raw';
import MANEE_HEART_SVG from './cat2/cat-khaomanee-receiving-heart.svg?raw';

/** ไฟล์ใหม่ → พิกัดไฟล์เดิม (วัดจากจุดหมุนหู/ไหล่ซ้ายที่ตรงกันพอดี) */
export const MOJI_OX = 88, MOJI_OY = 40.449;
/** ไฟล์ด้านหลัง (cat-orange-back 460.986 × 621.551) เลื่อนจากไฟล์เดิม (−51.014, −40.449) — วัดจากจุดหมุนหู/ไหล่ */
const FILES = { front: { text: MOJI_SVG, ox: MOJI_OX - 36.859, oy: MOJI_OY, root: 'cat-front' }, back: { text: MOJI_BACK2_SVG, ox: 51.361, oy: 41.074, root: 'cat-orange-back-2' },
  // มุมเฉียงขวา (cat-orange-perspective 22 พ.ย. — ไฟล์ส่งออกที่โมจิแก้ · น้องหัน yaw 0.75) — ไฟล์ใหญ่ วางห่างจากมุม (−445.44, −413.351)
  q3: { text: MOJI_Q3_SVG, ox: -445.44, oy: -413.351, root: 'cat-orange-perspective', flip: 1491.267 },
  // ชุดหน้า (cat-orange-emotion V.2 · 24 พ.ย.): หัวอย่างเดียว ตา 7 แบบ × ปาก 6 แบบ วางซ้อนกันในกลุ่ม eyes / mouth
  //   หัวตรงกับไฟล์ด้านหน้าหลังเลื่อนเพิ่ม 14.685 (วัดจากจุดแรกของหัว fill_8 และจมูก — ตรงกันทั้งสองจุด)
  emo: { text: MOJI_EMO_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY, root: 'cat-front' },
  // ชุดหน้าเพิ่ม (cat-orange-emotion V.3 · 24 พ.ย.): หัวเดียวกัน ตา มึน/หัวใจ/เจ็บ/เจ้าเล่ห์ · ปาก งอน/แลบลิ้นซน/เจ็บ/เจ้าเล่ห์/ตกใจ
  emo2: { text: MOJI_EMO2_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY, root: 'cat-front' },
  // ชุดปากใหม่ V.3(2) · 19 ธ.ค.: หัวเดียวกัน (จมูกพิกัดตรงกับชุดหน้าเดิมทุกจุด) · ปาก แลบลิ้นซน/ตกใจ/หิว/หาว/เศร้า/ยิ้ม/อ้า แทนของเดิม
  emo3: { text: MOJI_EMO3_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY, root: 'cat-front' },
  // ชุดหน้า V.6 · 20 ธ.ค.: หัว/จมูกพิกัดตรงกับชุดหน้าเดิมทุกจุด (วัดจาก fill_8 + nose)
  emo6: { text: MOJI_EMO6_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY, root: 'cat-front' },
  // ชุดหน้า V.7 (ผู้ใช้ 20 ธ.ค.): แสงวงกลมขาวในตา ขอบจางใส (เดิมไล่ไปขอบน้ำตาลเข้ม) · ทรงหัว/ตำแหน่งเท่า V.6 · ใช้เฉพาะตา
  emo7: { text: MOJI_EMO7_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY, root: 'cat-front' },
  // ตาครึ่งดวง V.8: หัวในไฟล์สูงกว่า V.7 0.626 (วัดจาก fill_8 + nose) · ใช้เฉพาะตา
  emo8: { text: MOJI_EMO8_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY + 0.626, root: 'cat-front' },
  // ท่าหมอบใหม่ของโมจิ (cat-orange-loaf · 27 พ.ย.): ขนาดเดียวกับไฟล์ด้านหน้า หัวอยู่ตำแหน่งท่ายืนพอดี (จมูก/หูในตรงกัน)
  //   ไฟล์เลื่อนจากด้านหน้า (+1002.7, +997.9) · ตัว/หางวางลงอีก LOAF_HEAD_MOJI (114.5) ให้ก้นแตะพื้น (เท้า y 648) ตามหัวที่ลดลงตอนหมอบ
  loaf: { text: MOJI_LOAF_SVG, ox: MOJI_OX - 1002.7, oy: MOJI_OY - 997.9 + 114.5, root: 'cat-orange-loaf' } };
// ท่าวิ่ง: พิกัดแต่ละจังหวะ = (0,0) ที่กลางหัว (แนวนอน) บนพื้น (แนวตั้ง) — กลางหัววัดจากภาพ (หัวไม่ส่ายไปมาระหว่างจังหวะ)
// ท่าลอยฟ้า: เลื่อนให้กลางตัวอยู่ x 300 และปลายเท้าล่างสุดแตะพื้น (y 648) แบบไฟล์เดิม — ตัววาดยกขึ้นตาม lift ของท่าเอง
FILES.float = { text: MOJI_FLOAT_SVG, ox: 27, oy: -14, root: 'cat-orange-float' };
FILES.maneeFloat = { text: MANEE_FLOAT_SVG, ox: 23.8, oy: -13.1, root: 'cat-White-khaomanee-float' };   // ทรงเท่าไฟล์น้องส้มทุกจุด เลื่อน (+3.2, −0.9)
// ท่านั่ง: เลื่อนให้กลางตัวอยู่ x 300 · ก้นแตะพื้น y 648 (วัดจากภาพ) · keepAll = ชิ้นที่ไม่มีชื่อ (ลาย/ขาในไฟล์นั่ง) เก็บไว้ด้วย ชื่อ _n + ลำดับ
FILES.sit = { text: MOJI_SIT_SVG, ox: -20.443, oy: -39.027, root: 'V.FAINAL-cat-orange-sitting', keepAll: true };
FILES.sway = { text: MOJI_SWAY_SVG, ox: 25, oy: 36, root: 'V.2_FAINAL-cat-orange-happy-swaying', keepAll: true };
FILES.sway2 = { text: MOJI_SWAY2_SVG, ox: 96.655, oy: 88.6, root: 'V.5_FAINAL-cat-orange-happy-swaying', keepAll: true };   // แนวนอนทับไฟล์เดิมพอดี (หัว หาง) · แนวตั้ง = ปลายเท้าแตะระดับเดิม
// ท่านั่งของแมวขาว: หางทับไฟล์น้องส้มพอดีทุกท่า (คลาด < 0.002) · โยก = ปลายเท้าระดับเดียวกับน้องส้ม
FILES.maneeSit = { text: MANEE_SIT_SVG, ox: 13.38, oy: 72.011, root: 'V.FAINAL-cat-orange-sitting', keepAll: true };
FILES.maneeLick = { text: MANEE_LICK_SVG, ox: 13.413, oy: 68.533, root: 'cat-White-khaomanee-paw-licking', keepAll: true };
FILES.maneeSway = { text: MANEE_SWAY_SVG, ox: 96.655, oy: 88, root: 'Body', keepAll: true };
FILES.maneeLoaf = { text: MANEE_LOAF_SVG, ox: 47.406, oy: 155.324, root: 'cat-White-khaomanee-loaf' };
FILES.maneeHeartOpen = { text: MANEE_HEART_SVG, ox: 51.075, oy: 38.087, root: 'V.1_FAINAL-cat-orange-receiving-heart', keepAll: true };
FILES.maneeHeartHug = { text: MANEE_HEART_SVG, ox: -537.525, oy: 37.086, root: 'V.2_FAINAL-cat-orange-receiving-heart', keepAll: true };
// ท่าเลีย: ตัวทรงเดียวกับไฟล์ท่านั่ง เลื่อน (−11.6, +3.3) ให้ทับไฟล์ท่านั่งพอดี (วัดจากลายเท้า _n4 · ลำตัว)
FILES.lick = { text: MOJI_LICK_SVG, ox: -11.6, oy: 3.3, root: 'V.FAINAL-cat-orange-sitting', keepAll: true };
FILES.wave = { text: MOJI_WAVE_SVG, ox: 24.15, oy: -22.4, root: 'V.2_FAINAL-cat-orange-wave', keepAll: true };
FILES.waveDown = { text: MOJI_WAVE2_SVG, ox: 51.741, oy: 41.049, root: 'cat-front' };   // แขนลงล่าง: ตัวในไฟล์ = ไฟล์ด้านหน้า เลื่อน (−0.6, −0.6)
// ท่ารับหัวใจ: เลื่อนให้กลางตัวอยู่ x 300 · เท้าแตะพื้น y 648 (วัดจากภาพ · ตัวทับไฟล์ด้านหน้า)
FILES.heartOpen = { text: MOJI_HEART_SVG, ox: -1515.95, oy: -1031.6, root: 'V.2_FAINAL-cat-orange-receiving-heart', keepAll: true };
FILES.heartHug = { text: MOJI_HEART_SVG, ox: -2104.55, oy: -1032.6, root: 'V.2_FAINAL-cat-orange-receiving-heart-2', keepAll: true };
FILES.heartEl = { text: MOJI_HEART_SVG, ox: 0, oy: 0, root: 'Element', keepAll: true };
FILES.emoQ = { text: MOJI_EMOQ_SVG, ox: 0, oy: 0, root: 'cat-head-left', xfGrad: true };
// V.3: กลับด้านแล้วทับหัวชุด V.2 พอดี (จุดแรกของปากเบ้ตรงกัน: 2919.657 − 1627.8 = 1291.857)
FILES.emoQ3 = { text: MOJI_EMOQ3_SVG, ox: 0, oy: 0, root: 'cat-head-Right', flip: 2919.657, xfGrad: true };
// V.4: เลื่อนให้จมูกทับจมูกชุด V.2 (1197.5,1143.1 → 1268.3,1280.7 · ขนาดหัวเท่ากัน)
FILES.emoQ4 = { text: MOJI_EMOQ4_SVG, ox: 70.8, oy: 137.6, root: 'cat-head-left', xfGrad: true };
// V.6: พิกัดหัวเท่า V.4 · หัวหันซ้าย = กลับด้านด้วยความกว้างไฟล์ แล้วทับหัวหันขวาพอดี (วัดจากเส้นเนื้อหัว: 957.7 + 1816.0 = 2773.7)
FILES.emoQ6 = { text: MOJI_EMOQ6_SVG, ox: 70.8, oy: 137.6, root: 'cat-head-left', xfGrad: true };
FILES.emoQ6L = { text: MOJI_EMOQ6_SVG, ox: 70.8, oy: 137.6, root: 'cat-head-right', flip: 2773.708, xfGrad: true };
FILES.emo9 = { text: MOJI_EMO9_SVG, ox: MOJI_OX + 14.685, oy: MOJI_OY + 0.626, root: 'emotion' };
FILES.front2 = { text: MOJI_FRONT2_SVG, ox: MOJI_OX - 36.859, oy: MOJI_OY, root: 'cat-front' };
// ท่ากระโดด: (0,0) = กลางหัว (แนวนอน · จมูก − 59.5 แบบท่าวิ่ง) บนพื้น (แนวตั้ง · y 1072) — ขนาดเดียวกับไฟล์ท่าวิ่ง
// ตีลังกา: (0,0) = กลางกรอบภาพของจังหวะนั้น (วัดจากภาพ) — โค้ดหมุนรอบจุดนี้ · 1 กลับหัว (ม้วน) · 2 ม้วนกลม (หัวขึ้น) · 3 คลายตัวกางแขนขา
[[216, 824, 2560.049, 112.274], [853, 794, 2539.14, 38.214], [1463, 777, 2560.049, 112.277]].forEach(([cx, cy, mx, my], i) => {
  const root = 'cat-orange-double-jump-' + (i + 1);
  FILES['djumpOld' + (i + 1)] = { text: MOJI_DJUMP_SVG, ox: -cx, oy: -cy, root };
  const [wx, wy] = i === 1 ? [-2549.226, -571.209] : [-2556.743, -592.371];   // แมวขาว: เลื่อนจาก V.2
  FILES['maneeDJump' + (i + 1)] = { text: MANEE_DJUMP_SVG, ox: -cx - mx - wx, oy: -cy - my - wy, root };
  FILES['djump' + (i + 1)] = { text: MOJI_DJUMP2_SVG, ox: -cx - mx, oy: -cy - my, root };   // mx, my = ที่วางบนกระดาษ V.2 ลบไฟล์เดิม
});
[639, 1286, 1873, 2489.5].forEach((hx, i) => {
  const root = 'cat-orange-jump-' + (i + 1), [mx, my] = i === 3 ? [14.65, -4.9] : [0, 0];
  FILES['jumpOld' + (i + 1)] = { text: MOJI_JUMP_SVG, ox: -hx, oy: -1072, root };
  FILES['jump' + (i + 1)] = { text: MOJI_JUMP2_SVG, ox: -hx - mx, oy: -1072 - my, root };
  const [wx, wy] = i === 3 ? [-302.955, -542.032] : [-304.781, -541.567];   // แมวขาว: เลื่อนจาก V.2
  FILES['maneeJump' + (i + 1)] = { text: MANEE_JUMP_SVG, ox: -hx - mx - wx, oy: -1072 - my - wy, root };
});
[756.5, 1414, 2009, 2656].forEach((hx, i) => {
  for (const [k, text, mx, my] of [['run', MOJI_RUN3_SVG, 0, 0], ['runOld', MOJI_RUN_SVG, 0, 0], ['maneeRun', MANEE_RUN_SVG, -419.967, -1019.827]]) FILES[k + (i + 1)] = { text, ox: -hx - mx, oy: -1545 - my, root: 'cat-orange-run-' + (i + 1) };
});
// แมวขาวมณี: ทรงทุกชิ้นตรงกับไฟล์น้องส้มจุดต่อจุดหลังเลื่อนเท่านี้ (วัดจากหัว/จมูก/ลำตัว) · มุมเฉียงกลับด้านให้หันขวาจอแบบไฟล์น้องส้ม
/** จุดเลื่อนของไฟล์ท่ายืนแมวขาว → พิกัดตัว (แผ่นสี manee-tone.js ใช้พิกัดเดียวกับไฟล์นี้) */
export const MANEE_AT = { ox: 51.767, oy: 26.344 };
FILES.manee = { text: MANEE_SVG, ...MANEE_AT, root: 'cat-front' };
FILES.maneeBack = { text: MANEE_BACK_SVG, ox: 51.361, oy: 41.074, root: 'cat-White-khaomanee-Back-2' };
FILES.maneeQ3 = { text: MANEE_Q3_SVG, ox: -1017.57, oy: 46, root: 'cat-orange-perspective-2', flip: 1514.621 };
// ชุดหน้าแมวขาว: หัวจุดต่อจุดกับไฟล์ด้านหน้า (วัดจาก fill_8 + line_1)
FILES.maneeEmo = { text: MANEE_EMO_SVG, ox: 102.135, oy: 15.341, root: 'cat-front' };
FILES.maneeEmo2 = { text: MANEE_EMO2_SVG, ox: -1.666, oy: 0, root: 'cat-front' };   // วัดจาก fill_8 (ก่อนตัดหัวออก)
// หันข้าง: ขนาดหัวเท่าชุดหน้าน้องส้ม (emoQ) เลื่อนอย่างเดียว — วัดจากเส้นเนื้อหัว
FILES.maneeEmoQ = { text: MANEE_EMOQ_SVG, ox: 999.7, oy: 1016.6, root: 'cat-orange-perspective-Left', xfGrad: true };
// V.2: พิกัดเท่าไฟล์แรกทุกจุด · หัวหันซ้ายกลับด้านด้วยความกว้างไฟล์ (28.6 + 902.6 = 931.2)
FILES.maneeEmoQ2 = { text: MANEE_EMOQ2_SVG, ox: 999.7, oy: 1016.6, root: 'cat-orange-perspective-Left', xfGrad: true };
FILES.maneeEmoQ2L = { text: MANEE_EMOQ2_SVG, ox: 999.7, oy: 1016.6, root: 'cat-orange-perspective-Right', flip: 931.248, xfGrad: true };
/** สีไล่นัยตาแบบใหม่ (ด้านหน้า V.3 radial-gradient-52): ขาวทึบกลาง → ใสที่ขอบ — ทาด้วยความจาง .38 ตามไฟล์ */
const REFLECT_STOPS = [[0, 'rgba(255,255,255,1)'], [0.193, 'rgba(255,255,255,1)'], [0.801, 'rgba(255,255,255,0)'], [0.997, 'rgba(255,255,255,0)']];
// ระยะเลื่อนของไฟล์ที่กำลังอ่าน (buildModel ตั้งค่าก่อนอ่าน — อ่านทีละไฟล์ ไม่ซ้อนกัน)
let OX = MOJI_OX, OY = MOJI_OY;
// FX = กลับซ้าย-ขวาก่อนเลื่อน (x → FX − x) · 0 = ไม่กลับ (FILES[…].flip = ความกว้างไฟล์)
let FX = 0;
const fx = (x) => (FX ? FX - x : x);

// ══ อ่านเส้น (d) → คำสั่ง M / L / C / Z พิกัดจริง ══
export function parseD(d) {
  const tk = d.match(/[MmLlHhVvCcSsQqTtZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
  const out = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx2 = null, cy2 = null, qx = null, qy = null;
  const num = () => +tk[i++];
  const cubic = (x1, y1, x2, y2, ex, ey) => {
    out.push(['C', x1, y1, x2, y2, ex, ey]);
    cx2 = x2; cy2 = y2; x = ex; y = ey;
  };
  while (i < tk.length) {
    if (/^[A-Za-z]$/.test(tk[i])) cmd = tk[i++];
    else if (!cmd || cmd === 'Z' || cmd === 'z') { i++; continue; }
    const rel = cmd >= 'a' && cmd <= 'z';
    const ox = rel ? x : 0, oy = rel ? y : 0;
    const C = cmd.toUpperCase();
    if (C !== 'C' && C !== 'S') cx2 = null;
    if (C !== 'Q' && C !== 'T') qx = null;
    if (C === 'Z') {
      out.push(['Z']);
      x = sx; y = sy;
    } else if (C === 'M') {
      x = ox + num(); y = oy + num();
      sx = x; sy = y;
      out.push(['M', x, y]);
      cmd = rel ? 'l' : 'L';   // ตัวเลขชุดถัดไปหลัง M = เส้นตรง
    } else if (C === 'L') {
      x = ox + num(); y = oy + num();
      out.push(['L', x, y]);
    } else if (C === 'H') {
      x = ox + num();
      out.push(['L', x, y]);
    } else if (C === 'V') {
      y = oy + num();
      out.push(['L', x, y]);
    } else if (C === 'C') {
      cubic(ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num());
    } else if (C === 'S') {
      // จุดควบคุมแรก = สะท้อนจุดควบคุมที่สองของโค้งก่อนหน้า (ไม่มีโค้งก่อนหน้า = จุดปัจจุบัน)
      const x1 = cx2 == null ? x : 2 * x - cx2, y1 = cy2 == null ? y : 2 * y - cy2;
      cubic(x1, y1, ox + num(), oy + num(), ox + num(), oy + num());
    } else if (C === 'Q' || C === 'T') {
      let px, py;
      if (C === 'Q') { px = ox + num(); py = oy + num(); } else { px = qx == null ? x : 2 * x - qx; py = qy == null ? y : 2 * y - qy; }
      const ex = ox + num(), ey = oy + num();
      const x0 = x, y0 = y;
      cubic(x0 + (2 / 3) * (px - x0), y0 + (2 / 3) * (py - y0), ex + (2 / 3) * (px - ex), ey + (2 / 3) * (py - ey), ex, ey);
      cx2 = null;
      qx = px; qy = py;
    } else {
      i++;   // คำสั่งที่ไฟล์นี้ไม่ใช้ (โค้งวงรี A) — ข้าม
    }
  }
  return out;
}
/** วงกลม → โค้งสี่ท่อน (ดัดได้แบบเส้นอื่น) */
function circleCmds(cx, cy, r) {
  const k = r * 0.5523;
  return [
    ['M', cx + r, cy],
    ['C', cx + r, cy + k, cx + k, cy + r, cx, cy + r],
    ['C', cx - k, cy + r, cx - r, cy + k, cx - r, cy],
    ['C', cx - r, cy - k, cx - k, cy - r, cx, cy - r],
    ['C', cx + k, cy - r, cx + r, cy - k, cx + r, cy],
    ['Z'],
  ];
}
const shiftCmds = (cmds) => cmds.map((q) => (q[0] === 'Z' ? q : q.map((v, j) => (j === 0 ? v : j % 2 ? fx(v) + OX : v + OY))));
export function buildPath(cmds, f, into = new Path2D()) {
  for (const c of cmds) {
    if (c[0] === 'M') into.moveTo(...(f ? f(c[1], c[2]) : [c[1], c[2]]));
    else if (c[0] === 'L') into.lineTo(...(f ? f(c[1], c[2]) : [c[1], c[2]]));
    else if (c[0] === 'C') {
      if (f) into.bezierCurveTo(...f(c[1], c[2]), ...f(c[3], c[4]), ...f(c[5], c[6]));
      else into.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    } else into.closePath();
  }
  return into;
}

// ══ สไตล์จาก <style> ══
function parseCss(text) {
  const rules = [];
  for (const [, sel, body] of text.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const props = {};
    for (const decl of body.split(';')) {
      const m = decl.indexOf(':');
      if (m > 0) props[decl.slice(0, m).trim()] = decl.slice(m + 1).trim();
    }
    rules.push({ classes: sel.split(',').map((s) => s.trim().replace(/^\./, '')), props });
  }
  return rules;
}
const INHERIT = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'];
export function rgba(hex, a = 1) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return hex || '#000';
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
function parseTransform(tr) {
  let m = new DOMMatrix();
  for (const [, fn, args] of (tr || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    if (fn === 'translate') m = m.translate(n[0], n[1] || 0);
    else if (fn === 'rotate') m = n.length >= 3 ? m.translate(n[1], n[2]).rotate(n[0]).translate(-n[1], -n[2]) : m.rotate(n[0]);
    else if (fn === 'scale') m = m.scale(n[0], n[1] ?? n[0]);
    else if (fn === 'skewX') m = m.skewX(n[0]);
    else if (fn === 'skewY') m = m.skewY(n[0]);
    else if (fn === 'matrix') m = m.multiply(new DOMMatrix(n));
  }
  return m;
}

// ══ อ่านไฟล์ → ชิ้นส่วน ══
// ชิ้น: { kind: 'shape', id, name, cmds, path, fill, stroke, width, cap, join, alpha }
//       { kind: 'group', id, name, ops, alpha } · { kind: 'clip', clip, clipCmds, ops }
// fill/stroke = สี (string) หรือสีไล่ { linear, cx, cy, fx, fy, r, x1, y1, x2, y2, m, stops, at }
// ไฟล์เดียวมีหลายจังหวะ (วิ่ง 1–4 / กระโดด 1–3) — อ่านไฟล์ครั้งเดียวแล้วใช้ต่อกัน (เดิมอ่านใหม่ทุกจังหวะ ครั้งละ ~100 ms) · ไม่ได้ใช้สักพักก็ปล่อยหน่วยความจำ
let docAt = null, docOff = 0;
function docOf(text) {
  clearTimeout(docOff);
  docOff = setTimeout(() => { docAt = null; }, 15000);
  if (docAt?.text === text) return docAt;
  const at = text.indexOf('<svg');
  if (at < 0) throw new Error('ไม่พบ <svg ในไฟล์ลายเส้นโมจิ');
  const doc = new DOMParser().parseFromString(text.slice(at), 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new Error('อ่าน SVG ลายเส้นโมจิไม่ได้');
  return (docAt = { text, doc, css: parseCss([...doc.querySelectorAll('style')].map((s) => s.textContent).join('\n')) });
}
/** ภาพฝังในไฟล์ (data URL) → Image (ถอดรหัสครั้งเดียวต่อภาพ · ใช้ซ้ำทุกท่าที่อ้างภาพเดียวกัน) */
const IMAGES = new Map();
function imageOf(href) {
  let img = IMAGES.get(href);
  if (!img) { img = new Image(); img.decoding = 'async'; img.src = href; IMAGES.set(href, img); }
  return img;
}
function buildModel(text, rootId = 'cat-front', keepAll = false, xfGrad = false) {
  const { doc, css } = docOf(text);
  const own = (el) => {
    const cls = new Set((el.getAttribute('class') || '').split(/\s+/).filter(Boolean));
    const p = {};
    for (const a of [...INHERIT, 'opacity', 'mask', 'clip-path']) if (el.hasAttribute(a)) p[a] = el.getAttribute(a);
    for (const r of css) if (r.classes.some((c) => cls.has(c))) Object.assign(p, r.props);
    // สีใน style="" (ไฟล์ด้านหน้า V.3 ส่งออกแบบนี้ทั้งไฟล์) — ชนะคลาสแบบ CSS จริง
    for (const decl of (el.getAttribute('style') || '').split(';')) {
      const m = decl.indexOf(':');
      if (m > 0) p[decl.slice(0, m).trim()] = decl.slice(m + 1).trim();
    }
    if (el.hasAttribute('fill-opacity')) p['fill-opacity'] ??= el.getAttribute('fill-opacity');
    return p;
  };
  const gradCache = {};
  const grad = (id) => {
    if (id in gradCache) return gradCache[id];
    const chain = [];
    for (let el = doc.getElementById(id), n = 0; el && n < 8; n++) {
      chain.push(el);
      const href = el.getAttribute('xlink:href') || el.getAttribute('href');
      el = href ? doc.getElementById(href.slice(1)) : null;
    }
    if (!chain.length) return (gradCache[id] = null);
    const attr = (a, d) => { for (const el of chain) if (el.hasAttribute(a)) return el.getAttribute(a); return d; };
    const stopEl = chain.find((el) => el.querySelector('stop'));
    const stops = stopEl ? [...stopEl.querySelectorAll('stop')].map((s) => [
      Math.max(0, Math.min(1, parseFloat(s.getAttribute('offset') || '0') * (/%/.test(s.getAttribute('offset') || '') ? 0.01 : 1))),
      rgba(s.getAttribute('stop-color') || '#000', +(s.getAttribute('stop-opacity') ?? 1)),
    ]) : [[0, '#000']];
    const cx = +attr('cx', 0), cy = +attr('cy', 0);
    const g = {
      linear: chain[0].tagName === 'linearGradient',
      cx, cy, fx: +attr('fx', cx), fy: +attr('fy', cy), r: +attr('r', 1),
      x1: +attr('x1', 0), y1: +attr('y1', 0), x2: +attr('x2', 1), y2: +attr('y2', 0),
      m: new DOMMatrix().translate(OX, OY).multiply(FX ? new DOMMatrix([-1, 0, 0, 1, FX, 0]) : new DOMMatrix()).multiply(parseTransform(attr('gradientTransform', ''))),
      stops,
    };
    // จุดกลางของสีไล่ในพิกัดตัว — ใช้หาว่าชิ้นนั้นถูกดัดไปเท่าไหร่ตรงจุดนี้
    const p = g.m.transformPoint(new DOMPoint(g.linear ? (g.x1 + g.x2) / 2 : cx, g.linear ? (g.y1 + g.y2) / 2 : cy));
    g.at = [p.x, p.y];
    return (gradCache[id] = g);
  };
  const paint = (v) => {
    if (!v || v === 'none') return null;
    const m = /^url\(#([^)]+)\)$/.exec(v);
    return m ? grad(m[1]) || null : v;
  };
  // transform บนชิ้น (วงรีหมุนในไฟล์มุมเฉียง) — ใช้ก่อนเลื่อนพิกัด
  const withXf = (el, cmds) => {
    const tr = el.getAttribute('transform');
    if (!tr || !cmds) return cmds;
    const m = parseTransform(tr);
    return cmds.map((q) => { if (q[0] === 'Z') return q; const o = [q[0]]; for (let j = 1; j < q.length; j += 2) { const p = m.transformPoint(new DOMPoint(q[j], q[j + 1])); o.push(p.x, p.y); } return o; });
  };
  const shapeCmds = (el) => shiftCmds0(withXf(el, rawCmds(el)));
  const shiftCmds0 = (c) => (c ? shiftCmds(c) : null);
  const rawCmds = (el) => {
    if (el.tagName === 'path') return parseD(el.getAttribute('d') || '');
    if (el.tagName === 'rect') {
      const x = +el.getAttribute('x') || 0, y = +el.getAttribute('y') || 0, w = +el.getAttribute('width'), h = +el.getAttribute('height');
      return [['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']];
    }
    if (el.tagName === 'polygon' || el.tagName === 'polyline') {
      const n = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
      const o = [];
      for (let j = 0; j + 1 < n.length; j += 2) o.push([j ? 'L' : 'M', n[j], n[j + 1]]);
      if (el.tagName === 'polygon') o.push(['Z']);
      return o;
    }
    return rawCmds0(el);
  };
  const rawCmds0 = (el) => {
    if (el.tagName === 'path') return parseD(el.getAttribute('d') || '');
    if (el.tagName === 'circle') return circleCmds(+el.getAttribute('cx'), +el.getAttribute('cy'), +el.getAttribute('r'));
    if (el.tagName === 'ellipse') {
      const rx = +el.getAttribute('rx'), ry = +el.getAttribute('ry'), ex = +el.getAttribute('cx'), ey = +el.getAttribute('cy');
      return circleCmds(0, 0, 1).map((q) => (q[0] === 'Z' ? q : q.map((v, j) => (j === 0 ? v : j % 2 ? ex + v * rx : ey + v * ry))));
    }
    return null;
  };
  // ชิ้นที่มี transform ของตัวเอง (วงรีเอียงในชุดหน้ามุมเฉียง): สีไล่ต้องหมุน/เลื่อนตามชิ้นด้วย — เดิมหมุนแต่เส้น จุดขาวในตาข้างไกลจึงเป็นเหลี่ยม
  //   เปิดเฉพาะไฟล์ที่ตั้ง xfGrad (ไฟล์ท่าอื่นจูนภาพไว้กับแบบเดิมแล้ว)
  const gradXf = (el, g) => {
    const tr = xfGrad && g && typeof g === 'object' && el.getAttribute('transform');
    if (!tr) return g;
    const S = new DOMMatrix().translate(OX, OY).multiply(FX ? new DOMMatrix([-1, 0, 0, 1, FX, 0]) : new DOMMatrix());
    const X = S.multiply(parseTransform(tr)).multiply(S.inverse()), p = X.transformPoint(new DOMPoint(g.at[0], g.at[1]));
    return { ...g, m: X.multiply(g.m), at: [p.x, p.y] };
  };
  const compile = (el, inh, refl = false) => {
    const ops = [];
    for (const c of el.children) {
      const tag = c.tagName;
      if (tag === 'defs' || tag === 'mask' || tag === 'style' || tag === 'title' || tag === 'clipPath') continue;
      // ภาพฝัง (ไฟล์ท่ารับหัวใจ: หัวใจเบลอฟุ้ง · แสงบนหัวใจ · เนื้ออุ้งเท้า) → ชิ้นภาพ: เมทริกซ์ (พิกัดตัว) + กว้าง/สูงในไฟล์
      //   <use> ของภาพใน <defs> (แก้มฟุ้งในไฟล์ท่าวิ่งแมวขาว: ภาพเดียวใช้สี่จังหวะ) = ภาพเดียวกัน วางด้วยตัวแปลงของ <use>
      const ref = tag === 'use' ? doc.getElementById((c.getAttribute('xlink:href') || c.getAttribute('href') || '').slice(1)) : c;
      if (tag === 'use' && ref?.tagName !== 'image') continue;
      if (ref.tagName === 'image') {
        const href = ref.getAttribute('xlink:href') || ref.getAttribute('href') || '';
        const w = +ref.getAttribute('width') || 0, h = +ref.getAttribute('height') || 0;
        if (!href || !w || !h) continue;
        const place = (m, el) => m.multiply(parseTransform(el.getAttribute('transform'))).translate(+el.getAttribute('x') || 0, +el.getAttribute('y') || 0);
        let m = place(new DOMMatrix().translate(OX, OY).multiply(FX ? new DOMMatrix([-1, 0, 0, 1, FX, 0]) : new DOMMatrix()), c);
        if (ref !== c) m = place(m, ref);
        const pt = (x, y) => { const q = m.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; };
        const img = imageOf(href);
        const p = own(c);
        ops.push({ kind: 'image', id: c.id || '', name: c.getAttribute('data-name') || c.id || '', img, w, h, m, alpha: p.opacity != null ? +p.opacity : 1,
          cmds: [['M', ...pt(0, 0)], ['L', ...pt(w, 0)], ['L', ...pt(w, h)], ['L', ...pt(0, h)], ['Z']] });
        continue;
      }
      const p = own(c);
      const sty = { ...inh };
      for (const a of INHERIT) if (p[a] != null) sty[a] = p[a];
      let alpha = p.opacity != null ? +p.opacity : 1;
      // นัยตา (กลุ่ม/ชิ้นชื่อ reflection…): ไฟล์ท่าวิ่ง/กระโดดตั้งความจางด้วย fill-opacity (.38) — อ่านเฉพาะชิ้นนี้ (ชิ้นอื่นคงแบบเดิม)
      const inRefl = refl || /^reflection/.test(c.id || '') || /^reflection/.test(c.getAttribute('data-name') || '');
      if (inRefl && p['fill-opacity'] != null) alpha *= +p['fill-opacity'];
      let op;
      if (tag === 'g') {
        op = { kind: 'group', id: c.id || '', name: c.getAttribute('data-name') || c.id || '', ops: compile(c, sty, inRefl), alpha };
      } else {
        const cmds = shapeCmds(c);
        if (!cmds) continue;
        let fill = gradXf(c, paint(sty.fill ?? '#000'));
        // นัยตาแบบใหม่ (ด้านหน้า V.3 · ผู้ใช้ 19 ธ.ค.): ขาว → ใส แทนขาว → น้ำตาลเข้ม — ทุกไฟล์ (ท่าวิ่ง กระโดด ชุดหน้า มุมเฉียง) ยังเป็นแบบเก่า
        //   เปลี่ยนเฉพาะสีไล่นัยตาที่ปลายเป็นน้ำตาลเข้ม (#2b1911) · นัยตาสีอื่น (ตาหัวใจชมพู) คงเดิม
        if (inRefl && fill && typeof fill === 'object' && /^rgba\(43,25,17,/.test(fill.stops[fill.stops.length - 1]?.[1] || '')) fill = { ...fill, stops: REFLECT_STOPS };
        op = {
          kind: 'shape', id: c.id || '', name: c.getAttribute('data-name') || c.id || '', cmds, alpha,
          path: buildPath(cmds, null),
          fill,
          stroke: gradXf(c, paint(sty.stroke)),
          width: parseFloat(sty['stroke-width'] ?? '1'),
          cap: sty['stroke-linecap'] || 'butt',
          join: sty['stroke-linejoin'] || 'miter',
        };
      }
      // หน้ากาก (mask) ของแบบ = รูปทรงที่ตัดอุ้งเท้าครีมให้อยู่ในขา/แขน — ใช้เป็นเส้นตัด (clip)
      // clip-path (ไฟล์มุมเฉียง — ส่งออกจาก Figma ซ้อนเส้นตัดหลายชั้น) ใช้แบบเดียวกับหน้ากาก
      const mk = /^url\(#([^)]+)\)$/.exec(p.mask || p['clip-path'] || '');
      const mEl = mk && doc.getElementById(mk[1]);
      if (mEl) {
        const clipCmds = [...mEl.querySelectorAll('path, circle, ellipse, rect, polygon')].map(shapeCmds).filter(Boolean);
        ops.push({ kind: 'clip', clipCmds, clip: clipCmds.reduce((pp, q) => buildPath(q, null, pp), new Path2D()), ops: [op] });
      } else ops.push(op);
    }
    return ops;
  };
  const root = doc.getElementById(rootId) || doc.documentElement;
  const parts = {};
  // ชิ้นที่ไฟล์ส่งมาไม่มีชื่อ: เดาจากชิ้นก่อนหน้า (ฉบับแก้แก้ม 21 พ.ย. — พุงหลุดชื่อ 'belly' เหลือแต่ path เปล่าต่อจากแขนขวา)
  const UNNAMED_AFTER = { 'arm-right': 'belly' };
  let prev = '';
  let nth = 0;
  for (const c of root.children) {
    nth++;
    const id = c.id || (UNNAMED_AFTER[prev] && !parts[UNNAMED_AFTER[prev]] ? UNNAMED_AFTER[prev] : keepAll ? '_n' + nth : '');
    if (c.id) prev = c.id;
    if (!id || id === 'pivots') continue;
    parts[id] = compile({ children: [c] }, {});
    // ชิ้นเดี่ยวที่เพิ่งได้ชื่อ: ตั้งชื่อให้ตัว shape ด้วย (ผู้ใช้ค้นด้วยชื่อชิ้น เช่น hook 'belly' ของ cat2)
    if (!c.id && parts[id].length === 1 && !parts[id][0].id) Object.assign(parts[id][0], { id, name: id });
  }
  // จุดหมุน: วงกลมรัศมี 5 ที่เส้นเริ่มจากจุดล่างสุด → กลาง = (x, y − 5)
  const piv = {};
  for (const p of root.querySelectorAll('#pivots path, #pivots circle')) {
    const name = p.id.replace(/^pivot-/, '');
    if (p.tagName === 'circle') piv[name] = { x: fx(+p.getAttribute('cx')) + OX, y: +p.getAttribute('cy') + OY };
    else {
      const [x, y] = (p.getAttribute('d').match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
      piv[name] = { x: fx(x) + OX, y: y - 5 + OY };
    }
  }
  // กลางตา = วงตาดำ (iris)
  const eye = {};
  for (const side of ['left', 'right']) {
    const c = root.querySelector(`#eye-${side} circle`);
    if (c) eye[side] = { x: fx(+c.getAttribute('cx')) + OX, y: +c.getAttribute('cy') + OY, r: +c.getAttribute('r') };
  }
  // ปาก (เส้น ω) — จุดกลาง/ขอบบน-ล่าง ไว้วางปากอ้า
  const mouthOp = findOp(parts.face || [], 'mouth');
  let mouth = null;
  if (mouthOp?.cmds) {   // ไฟล์มุมเฉียง: 'mouth' เป็นกลุ่ม (ไม่ใช่เส้นเดี่ยว) — ไม่ต้องใช้จุดปาก
    const pts = mouthOp.cmds.filter((q) => q[0] !== 'Z').flatMap((q) => { const o = []; for (let j = 1; j < q.length; j += 2) o.push([q[j], q[j + 1]]); return o; });
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    mouth = { x: (Math.min(...xs) + Math.max(...xs)) / 2, top: Math.min(...ys), bottom: Math.max(...ys), w: Math.max(...xs) - Math.min(...xs) };
  }
  return { parts, piv, eye, mouth };
}
export function findOp(ops, id) {
  for (const op of ops) {
    if (op.id === id || op.name === id) return op;
    if (op.ops) { const r = findOp(op.ops, id); if (r) return r; }
  }
  return null;
}

const MODELS = {};
/** ชิ้นนี้เป็นส่วนไหนของตัว: h หัว/หู/หน้า · t หาง · a แขน · l ขา (ขนสีอื่นบนโครงน้องส้มใช้เลือกสีของส่วนนั้น — coatOp ใน cat2.js) */
const partTag = (role, which) => (/^emo/.test(which) || /^(cat-(front|face|head)|head|face|ear)/.test(role) ? 'h' : /^tail/.test(role) ? 't' : /^arm/.test(role) ? 'a' : /^leg/.test(role) ? 'l' : null);
const tagOps = (ops, cp) => { for (const o of ops) { o.cp = cp; if (o.ops) tagOps(o.ops, cp); } };
/** ชิ้นส่วนทั้งหมดของไฟล์โมจิ (อ่านครั้งแรกครั้งเดียว) */
export function mojiModel(which = 'front') {
  if (!MODELS[which]) {
    const f = FILES[which];
    OX = f.ox; OY = f.oy; FX = f.flip || 0;
    MODELS[which] = buildModel(f.text, f.root, !!f.keepAll, !!f.xfGrad);
    for (const [role, ops] of Object.entries(MODELS[which].parts)) { const cp = partTag(role, which); if (cp) tagOps(ops, cp); }
  }
  return MODELS[which];
}
/** เนื้อในของชิ้น (เช่น 'ear-left') — ไฟล์ห่อแต่ละชิ้นเป็นกลุ่มชื่อเดียวกัน */
export function mojiPart(id, which = 'front') {
  const ops = mojiModel(which).parts[id] || [];
  return ops.length === 1 && ops[0].kind === 'group' && ops[0].id === id ? ops[0].ops : ops;
}

// ══ แปลงเป็นชุดคำสั่งของ cat2.js ══
// cat2 วาดสีไล่โดยแปลงวงกลมหน่วย (0,0 r1) ด้วยเมทริกซ์ m · สีบนชิ้นผ่านตาราง ROLE (ตัวพิมพ์ใหญ่)
// lineK = ตัวคูณเส้นของ cat2 (LINE_K) — หารไว้ก่อน เส้นในไฟล์โมจิเป็นความหนาสุดท้ายอยู่แล้ว
export function toCat2Ops(ops, lineK = 1) {
  // สีไล่แนวตรง (ไฟล์ท่านั่ง 19 ธ.ค.: เส้นแขนจางด้านบน → เข้มด้านล่าง) → จุดต้น/ปลายในพิกัดตัว
  const lin = (g) => {
    if (!g || typeof g !== 'object' || !g.linear) return null;
    const a = g.m.transformPoint(new DOMPoint(g.x1, g.y1)), b = g.m.transformPoint(new DOMPoint(g.x2, g.y2));
    return { p: [a.x, a.y, b.x, b.y], stops: g.stops };
  };
  const conv = (o) => {
    if (o.kind === 'group') return { kind: 'group', id: o.id, cp: o.cp, ops: o.ops.map(conv) };
    if (o.kind === 'clip') return { kind: 'clip', cp: o.cp, clip: o.clip, clipCmds: o.clipCmds, ops: o.ops.map(conv) };
    if (o.kind === 'image') return { kind: 'image', id: o.id, cp: o.cp, img: o.img, w: o.w, h: o.h, m: o.m, alpha: o.alpha, cmds: o.cmds };
    const g = o.fill && typeof o.fill === 'object' && !o.fill.linear ? o.fill : null;
    return {
      kind: 'shape', id: o.id, cp: o.cp, path: o.path, cmds: o.cmds,
      fill: typeof o.fill === 'string' ? o.fill.toUpperCase() : null,
      grad: g ? {
        m: g.m.translate(g.cx, g.cy).scale(g.r),
        f: [(g.fx - g.cx) / (g.r || 1), (g.fy - g.cy) / (g.r || 1)],   // จุดโฟกัสในพิกัดวงกลมหน่วย
        stops: g.stops,
        at: g.at,   // จุดกลางสีไล่ (พิกัดตัว) — ตัวดัดจุดใช้หาว่าสีไล่ต้องเลื่อน/หมุนตามเท่าไหร่
      } : null,
      lgrad: lin(o.fill),
      fillAlpha: o.alpha ?? 1,
      stroke: typeof o.stroke === 'string' ? o.stroke.toUpperCase() : null,
      // เส้นลงสีไล่วงกลม (ชุดหน้า V.3: ตามึนก้นหอย / ตาเจ็บ >< — กลางส้ม ขอบน้ำตาลเข้ม) · รูปแบบเดียวกับ grad
      sgrad: o.stroke && typeof o.stroke === 'object' && !o.stroke.linear ? {
        m: o.stroke.m.translate(o.stroke.cx, o.stroke.cy).scale(o.stroke.r),
        f: [(o.stroke.fx - o.stroke.cx) / (o.stroke.r || 1), (o.stroke.fy - o.stroke.cy) / (o.stroke.r || 1)],
        stops: o.stroke.stops,
      } : null,
      lsgrad: lin(o.stroke),
      width: (o.width || 1) / lineK,
      cap: o.cap, join: o.join,
    };
  };
  return ops.map(conv);
}
