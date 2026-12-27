// Static poses. World-space origin is the centre of the soil at (256,470).
import { writeFileSync } from 'node:fs'
import { path, oval, line, at, use, asset, gradient, glow, across, defs } from '../vector.mjs'

const ink='#583913', face='#492505', veins='#658c08'
const apple=glow('apple','#c6e626','#adda16','#94c308',.36,.25,.92)
const light=gradient('light','#d1eb33','#b1dc18','#a3d311')
const palm=gradient('palm','#a9cc0b','#749405')
const shine='#ddf35a', under='#729808'
const skin=across('skin','#e89b36','#ffb948','#ffbd52','#f7aa3b')
const seam='#c5792a', shade='#ce762a70'
const fruit=gradient('fruit','#ffd127','#ffeb28','#ffd30a')
const earth=gradient('earth','#bf8348','#aa6933')
const ochre='#7b4518'
const outline=(d,f=apple,w=6.6)=>path(d,f,ink,w)
const vein=d=>path(d,veins)
const gleam=d=>path(d,shine)

// Four independent leaves pivot about the collar. The fruit tucks under the left leaf.
asset('back',
 outline('M-18 -3C-63 -55 -120 -74 -146 -32C-164 -4 -153 12 -136 1Q-104 -16 -75 4L-33 -2Z',palm)+
 vein('M-140 -7Q-117 -40 -76 -23Q-112 -34 -140 -7'))
asset('spear',
 outline('M-44 -95C-33 -153 25 -210 78 -209C111 -209 112 -191 106 -166C101 -141 108 -122 88 -112C76 -106 89 -97 77 -89Q48 -70 42 -19L-1 0Z',apple)+
 gleam('M-24 -131C3 -178 63 -213 92 -204Q98 -202 100 -197Q92 -200 80 -198C72 -182 24 -162 35 -186Q2 -165 -24 -131')+
 path('M0 -35C25 -48 49 -66 78 -86Q51 -59 42 -20L1 -3Z','#7da50088')+
 vein('M-1 -10Q-4 -127 71 -174Q21 -137 4 -14M16 -110Q41 -135 81 -124Q39 -124 13 -99'))
asset('east',
 outline('M-1 -1C35 -74 90 -116 154 -93C188 -81 213 -56 216 -32C219 -13 205 -12 182 -12C162 -12 159 -23 151 -16C136 -1 115 3 84 -5C51 -13 31 -13 13 0Q4 5 -1 -1Z',light)+
 gleam('M13 -17C59 -84 127 -123 192 -66C144 -95 70 -85 13 -17')+
 path('M8 -2Q43 -25 85 -12Q129 -1 149 -14Q125 5 83 -6Q39 -16 17 -1Z','#779d0c59')+
 vein('M109 -6Q106 -34 81 -59Q109 -41 116 -5ZM148 -19Q141 -49 121 -70Q148 -53 155 -20Z'))
asset('west',
 outline('M0 -1C8 -67 -23 -137 -85 -145C-143 -154 -185 -120 -190 -91C-194 -65 -146 -87 -123 -66C-103 -46 -89 -46 -68 -48C-39 -50 -29 -22 -19 -5Q-10 2 0 -1Z',light)+
 gleam('M-175 -110C-140 -151 -75 -154 -32 -111Q-25 -97 -42 -107Q-61 -119 -66 -130Q-138 -148 -180 -108')+
 path('M-118 -66Q-95 -50 -64 -55Q-34 -59 -18 -15Q-41 -55 -71 -50Q-98 -46 -118 -66','#91b908')+
 vein('M-7 -5C-11 -83 -65 -122 -118 -130Q-32 -128 -7 -52Q-3 -30 -7 -5M-129 -73Q-108 -98 -70 -105Q-108 -91 -122 -66Z'))
asset('fruitBunch',
 outline('M-26 -24Q13 -41 31 -12C48 17 24 49 5 39Q-2 36 -8 38Q-40 43 -43 19C-64 13 -60 -17 -46 -13Q-35 -9 -26 -24Z',fruit,6.4)+
 path('M-49 -10C-18 -2 -23 -37 9 -24L28 -14Q-1 -22 -26 -10Q-38 -5 -49 -10','#eda30e')+
 path('M-53 5Q-39 15 -30 6Q-37 16 -46 14M-38 22Q-14 34 3 7Q-6 34 -26 33M-7 36Q20 30 31 4Q26 28 10 36Z','#f7b305')+
 path('M-45 13Q-13 9 -4 -27L2 -27C-4 0 -21 14 -42 18ZM-9 34Q15 13 11 -27L16 -25Q23 12 -3 36Z','#cf8616')+
 path('M-47 -5Q-36 -1 -28 -7Q-37 1 -47 -1M-28 23Q-11 23 1 3Q-9 25 -28 23','#fff569'))
function crown(x,y,scale,tilt,reach,lift=0){
 return at(x,y,scale,
  use('back',0,0,.99)+use('spear',0,0,1,tilt)+
  use('east',0,0,reach+' 1',lift)+use('fruitBunch',-68,-18,.995)+
  use('west',0,0,1,-tilt*.45))
}

// A wide muzzle and a small pink tongue keep the expressions legible at runner scale.
asset('mouth',
 path('M-11 -4Q-11 -6 -8 -5Q0 -1 10 -5Q13 -5 11 -1Q8 16 0 16Q-10 15 -11 -4Z','#702310',face,3.2)+
 path('M-8 1Q0 0 6 7Q1 18 -5 10Q-8 5 -8 1','#f87b6a'))
const smile='M-9 0C-5 9 5 9 9 0'
const frown='M-11 3Q-1 -9 11 3'
function expression(mode,x,y,r=0,k=1){
 const eyes=[-1,1].map(s=>{
   let eye
   if(mode==='calm')eye=oval(0,0,9.3,14.8,face)
   else if(mode==='happy')eye=line('M-13 3C-11 -14 8 -16 13 3',face,7.6)
   else if(mode==='dash')eye=line('M-10 5Q-4 -5 13 -8',face,8)
   else eye=path('M-11 -1Q-8 -6 9 -14C13 0 10 15 1 15Q-9 15 -11 -1Z',face)+line('M-11 -1L11 -14',face,5.6)
   return at(30*s,0,s+' 1',eye)
 }).join('')
 const mouth=mode==='calm'?line(smile,face,5.1):mode==='angry'?line(frown,face,6.1):mode==='dash'?'':use('mouth')
 return at(x,y,k,eyes+at(0,14,1,mouth),r)
}
asset('mound',
 path('M-150 6Q-146 -6 -129 0Q-123 -14 -104 -10C-94 -27 -62 -26 -44 -10Q-19 -26 14 -11Q30 -21 45 -15C57 -34 92 -29 101 -14Q120 -17 126 -5Q141 -9 149 4C145 12 116 3 110 8Q97 11 48 9C28 15 -8 4 -35 10Q-54 12 -78 9Q-98 14 -109 8L-149 8Z',earth)+
 path('M-150 6Q-147 -6 -129 -3Q-123 -18 -105 -14C-90 -36 -60 -28 -44 -16Q-18 -32 14 -16Q28 -26 44 -20C57 -39 92 -33 102 -18Q120 -20 127 -8Q142 -10 149 4Q142 -6 123 -2Q117 -15 99 -11Q73 -38 49 -15L54 -10Q33 -22 14 -8Q-20 -26 -51 -5L-47 -11Q-75 -36 -100 -9L-98 -7Q-118 -15 -126 4Q-140 -1 -150 6',ochre)+
 oval(-102,12,9,4,'#b06d34')+oval(68,10,14,4.6,'#b27139')+oval(91,14,4.4,2.4,'#b27139'))
asset('soilChip',
 path('M-12 -2C-9 -16 15 -9 13 2Q13 11 -3 8Q-14 8 -12 -2Z',earth,ochre,3.1)+
 path('M-10 -4Q-4 -13 8 -5Q-1 -9 -10 -1','#dda666'))
const chips=coords=>coords.map(([x,y,k,r])=>use('soilChip',x,y,k,r)).join('')
const bed=(k=1,h=1)=>use('mound',0,468,k+' '+h)
const shineBark=(x,y)=>at(x,y,1,oval(0,0,6,13,'#ffdc79')+oval(7,41,6,8,'#ffd978'),18)
const collar='M-46 -8Q0 -3 43 -9Q26 -2 38 21C22 2 -33 -1 -48 29Z'
const rim='M-49 -6Q0 3 47 -8Q37 10 0 9Q-39 7 -49 -6'
const neck=(x,y,r=0)=>at(x,y,1,path(collar,shade)+path(rim,'#a9591a'),r)
const ring=(x,y,k=1,r=0)=>at(x,y,k,path('M-58 -8Q-5 11 58 -8L59 -1Q2 20 -60 -1Z',seam),r)
const stroke=(d)=>line(d,ink,6.6)

// Pose 01: soil kicked sideways.
function emerge(){
 const body='M-83 462C-71 396 -76 398 -57 346Q-49 324 -61 309L57 307C32 339 72 334 69 465'
 return path(body,skin)+path('M-78 452Q-73 384 -53 343L-46 320L-7 319Q-49 358 -49 451Z',shade)+
  neck(3,320)+ring(1,361,'.96 .82',-3)+stroke(body)+expression('catch',12,394,-3,.96)+
  crown(4,320,'.99 1',-1,.94,0)+bed(1.06,1.48)+
  chips([[-148,416,'1.77 1.62',18],[-114,376,'.85 .74',32],[-102,417,.5,35],[132,375,'1.55 1.14',-43],[98,403,.63,-44],[116,427,.54,-21],[148,419,.64,-34]])
}
asset('arm',
 outline('M-42 340C-85 256 -157 240 -217 292Q-255 328 -225 330C-172 341 -147 381 -89 365Q-60 354 -42 340Z',apple)+
 gleam('M-221 304C-171 251 -119 252 -69 304C-121 262 -169 254 -221 304')+
 path('M-44 339Q-99 310 -123 267Q-91 304 -44 339',veins)+
 vein('M-175 346Q-165 303 -126 290Q-155 305 -166 350ZM-107 363Q-105 324 -87 310Q-101 334 -99 361Z'))
const standing='M-79 464Q-61 391 -58 337Q-61 296 -47 249Q-43 234 -58 218L57 218Q37 231 49 252Q61 286 59 335Q62 394 76 465'
function idle(){
 return path(standing,skin)+path('M-77 456Q-61 386 -57 337L-46 239L-12 230Q-45 256 -43 331Q-38 392 -51 458Z',shade)+
 neck(5,229)+ring(1,266,'.87 .54',3)+ring(1,345)+ring(0,399,'1.1 1')+
 shineBark(-26,375)+stroke(standing)+expression('calm',5,295)+
 crown(6,229,1,1,1,0)+
 use('arm')+outline('M45 341C83 247 159 230 223 284Q252 316 226 326Q195 331 155 354C116 377 95 369 45 341Z')+
 gleam('M53 331C100 237 187 246 225 293Q204 272 171 270Q162 286 116 285Q109 284 116 267Q87 276 53 331')+
 vein('M48 338Q78 308 99 300Q103 283 118 270Q111 282 107 296Q147 279 197 287Q121 284 48 338M168 343Q159 321 137 300Q162 311 176 340Z')+bed()
}

// A small, rounded five-point star. Light and light streaks are painted per pose.
asset('star',
 path('M-8 -39C1 -53 8 -49 12 -39L21 -23L39 -19Q56 -15 44 -2L29 12L30 32Q31 45 18 41L-1 34L-19 42Q-32 48 -31 34L-30 13L-45 -3Q-56 -17 -39 -19L-18 -22Z',
  glow('wish','#fff862','#ffe521','#ffc008'), '#ae6d00',6.8)+
 path('M-37 -12Q-23 -14 -15 -14Q-10 -15 -6 -26Q2 -41 4 -23C5 -11 -7 -4 -15 -6Q-32 -8 -37 -12','#fffed0'))
const rays=(x,y,k,r)=>at(x,y,k,
 path('M-27 -64Q-37 -90 -26 -90Q-18 -92 -20 -64Q-22 -57 -27 -64M-2 -64Q-6 -96 4 -95Q16 -95 4 -64Q1 -56 -2 -64M24 -55Q41 -86 49 -78Q57 -71 31 -51Q21 -44 24 -55','#ffbb06'),r)
function catchStar(){
 const body='M-93 465Q-81 412 -67 357Q-77 317 -63 273Q-50 244 -61 221L48 222Q30 240 45 258Q74 322 57 355L64 465'
 return path('M-77 288Q-55 279 -57 325L-64 349L-94 326Z',under)+
 path(body,skin)+path('M-87 458L-65 355Q-75 312 -61 273L-51 232L-18 233Q-52 275 -41 341L-55 459Z',shade)+
 neck(-6,236)+ring(-3,273,'.91 .78')+stroke(body)+expression('catch',4,302,-5,.98)+
 crown(-5,234,'1 1',3,.99,9)+
 path('M137 130Q144 14 151 22Q155 26 143 130Q139 144 137 130M164 84Q169 10 175 15Q180 18 170 85Q165 101 164 84M180 141Q186 43 193 64Q195 70 187 142Q182 156 180 141',gradient('streak','#ffca48','#df9600'))+
 line('M161 153L149 262','#fff7d9',15)+line('M161 153L149 262','#e2b52b',5.5)+
 use('star',90,355,1.06,7)+rays(91,352,1,13)+
 outline('M64 381C2 461 -135 429 -126 342Q-122 294 -69 285C-117 344 -43 339 24 352Q64 357 64 381Z')+
 path('M-71 288C-107 331 -69 341 -40 343Q-115 340 -96 297Z',under)+
 gleam('M-84 300Q-100 344 -22 345Q45 350 60 374C1 347 -101 373 -84 300')+
 vein('M-101 382Q-97 357 -83 347Q-95 362 -96 391ZM-41 411Q-38 373 -15 362Q-32 378 -41 411')+
 outline('M46 401C87 351 158 371 166 324Q171 304 186 329C223 405 139 457 60 433Q37 425 46 401Z')+
 gleam('M55 394Q77 374 120 364Q163 355 168 326Q177 351 145 364Q82 383 55 394')+
 vein('M125 432Q139 407 139 373Q150 407 132 431Z')+bed(.98,.81)
}
function dash(){
 const body='M-88 456Q-57 398 -40 337Q-28 290 -9 251L-12 234L82 238Q71 252 82 275Q94 311 75 351L29 465'
 return path('M-155 459C-190 470 -210 448 -197 428C-223 406 -171 369 -157 403Q-155 408 -157 414Q-136 409 -134 432Q-108 436 -125 458Z',
 gradient('dust','#fff2bf','#ffd598'),'#b3783c',5)+
 path('M-177 458Q-143 448 -134 437Q-119 439 -118 455Q-150 467 -177 458','#ffdaa0')+
 chips([[-114,419,.52,25],[-91,432,.35,12]])+
 path('M-178 318Q-131 297 -90 309Q-77 314 -96 313Q-125 310 -178 318M-178 354Q-143 328 -92 332Q-77 335 -92 338Q-134 339 -178 354M-135 377Q-120 360 -91 361Q-81 364 -91 366Q-111 368 -135 377','#895021')+
 outline('M61 283C164 276 177 409 107 415L25 346Z',leafShadow)+
 gleam('M92 290C144 294 164 378 126 402Q147 342 92 290')+
 path('M69 301Q131 321 125 391L67 371','#739708')+
 path(body,skin)+path('M-84 452Q-45 367 -17 272L15 249Q-35 371 -45 454Z',shade)+
 neck(36,241,5)+ring(33,273,'.81 .64',6)+ring(-6,406,'.96 1',17)+stroke(body)+
 expression('dash',32,302,5,.9)+crown(38,243,'.91 .97',-1,.98,2)+
 outline('M-32 284C-41 306 36 306 103 376Q151 436 93 422C-78 444 -95 325 -32 284Z')+
 gleam('M-36 296Q-28 309 16 322Q66 341 104 384Q46 342 -5 326Q-35 317 -36 296')+
 vein('M-46 369Q-41 332 -6 319Q-34 337 -46 369M-13 405Q-10 363 43 344Q-4 373 -6 411Z')+
 bed(.97,1.02)
}
const leafShadow=gradient('fold','#bae020','#719508')
function reveal(){
 const body='M-85 464Q-70 412 -59 355Q-57 272 -42 251Q-39 242 -46 224L67 224Q45 236 64 266Q94 319 64 356L69 461'
 return at(-13,0,'.96 1',path(body,skin)+
 path('M-80 458Q-67 393 -55 336L-39 247L-15 237Q-37 320 -37 369L-54 455Z',shade)+
 neck(10,234)+ring(11,268,'.95 .64')+ring(6,352,'1.16 1')+ring(0,401,'1.17 1')+
 shineBark(-24,385)+stroke(body)+expression('happy',17,292,-8,1.01)+
 crown(9,235,'.99 .99',-2,.82,-6)+
 outline('M-25 338C-98 327 -139 264 -212 268C-236 269 -231 298 -222 322C-190 410 -70 418 -25 338Z')+
 gleam('M-206 272C-139 268 -104 329 -45 339C-118 324 -133 278 -206 272')+
 vein('M-39 345Q-112 343 -185 287Q-149 302 -125 317Q-92 337 -39 345M-191 352Q-173 323 -134 321Q-171 333 -191 352M-132 382Q-127 348 -106 337L-118 311L-96 336Q-121 351 -125 384Z')+
 outline('M54 354C101 290 161 289 232 295Q271 303 237 322C192 346 165 419 61 372Q49 368 54 354Z')+
 gleam('M67 344C100 301 156 292 232 299Q254 306 225 311Q115 311 67 344')+
 vein('M108 356Q120 315 186 306Q134 317 108 356')+
 use('star',181,280,.96,8)+rays(186,276,.89,22)+at(248,257,1,oval(0,0,12,5,'#ffbb06'),-12)+bed(1,.92))
}
function angry(){
 const body='M-83 464Q-63 393 -63 347L-45 272Q-40 253 -57 249L62 245Q42 258 54 282Q73 331 76 458'
 return path('M56 322Q107 331 86 364L55 370Z',under)+path(body,skin)+path('M-80 458Q-68 370 -57 327L-42 265L-6 257Q-40 289 -41 365L-55 454Z',shade)+
 neck(7,260)+ring(5,302,'.98 .88')+stroke(body)+expression('angry',10,331,-2,.94)+
 crown(8,261,'1 .96',-2,.92,0)+
 outline('M1 401C30 346 117 377 78 325C157 343 118 472 0 460Z')+
 path('M78 328Q96 365 65 359Q108 356 93 334Z',under)+
 gleam('M14 391Q30 368 71 361Q99 356 95 338Q110 362 70 369Q29 375 14 391')+
 vein('M93 424Q90 385 66 374Q89 399 86 433ZM65 453Q55 410 41 403Q53 420 56 456Z')+
 outline('M11 461C-120 485 -134 339 -60 317C-83 380 27 320 11 461Z')+
 path('M-62 322Q-75 349 -48 355Q-91 351 -80 332Z',under)+
 gleam('M-84 336C-96 382 -6 347 8 421C-21 362 -108 389 -84 336')+
 vein('M-74 415Q-70 371 -44 369Q-66 386 -68 422ZM-36 447Q-34 412 -14 397Q-30 422 -28 455Z')+
 bothWiggles()+chips([[-149,409,1.02,16],[-122,423,.57,36],[-151,445,.41,16],[158,425,.89,-39],[130,436,.5,-30],[169,448,.37,-12]])+bed(1.13,1.12)
}
function bothWiggles(){
 const wave='M0 0C8 12 -10 13 -2 25S-6 40 -2 52'
 return at(-135,306,1,line(wave,ink,6),8)+at(-116,296,1.05,line(wave,ink,6),9)+
 at(132,278,.91,line(wave,ink,7),-12)+at(153,300,.87,line(wave,ink,7),-7)
}

const poses={emerge,idle,catch:catchStar,dash,reveal,angry}
const names=Object.keys(poses).map((id,i)=>'0'+(i+1)+'-'+id)
const frames=Object.values(poses).map(f=>f())
function svg(w,h,body){
 const ids=new Set()
 function collect(s){
   for(const [,id] of s.matchAll(/(?:href="|url\()#([\w-]+)/g)){
     if(!ids.has(id)){
       if(!defs[id])throw Error('Unknown graphic '+id)
       ids.add(id)
       collect(defs[id])
     }
   }
 }
 collect(body)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+Array.from(ids,id=>defs[id]).join('')+'</defs>'+body+'</svg>'
}
function save(file,body){writeFileSync(new URL(file,import.meta.url),body)}
frames.forEach((f,i)=>save(names[i]+'.svg',svg(512,512,at(256,0,1,f))))
save('sheet.svg',svg(1536,1024,frames.map((f,i)=>at(256+i%3*512,Math.floor(i/3)*512,1,f)).join('')))
