import {repeat,path,oval,box,at,use,gradient,asset,line,both,glow,across,wood,ink,honey,ivory,rail,bark,lime,leaf,fruit} from './vector.mjs'

asset('post',
 box(-9,-78,18,79,6,bark,wood,2.1)+
 path('M-6 -70Q-2 -36 -6 -8Q2 -33 -6 -70M5 -55Q8 -20 5 -10Z','#a551197a')+
 line('M-6 -73L-6 -55','#ffdd8d',1.6)+oval(0,-74,8.9,4,wood)+oval(0,-74,8.1,3.5,ivory)+oval(0,-74,6,2.6,'#ffcc66'))
asset('bar',
 path('M-72 -8Q-7 -20 70 -9Q75 -8 73 3Q72 10 66 9Q2 0 -68 10Q-76 11 -72 -8Z',rail,wood,2.3)+
 line('M-68 -6Q-1 -18 68 -7','#ffdf87',1.9)+
 path('M-33 -6Q-3 -15 35 -5Q-4 -10 -22 -4Q-15 -3 1 -2Q-46 -2 -33 -6M36 2Q2 0 -7 -4Q10 -1 36 -2','#bd601e5e'))
asset('fence',use('bar',0,-51)+use('bar',0,-21)+
 both(s=>at(48*s,0,1,use('post')+use('bolt',0,-55,2.04)+use('bolt',0,-24,2)+
 use('tuft',-6*s,0,s*.55+' .55')+use('flowerHead',8*s,-10,.157),s*1.5)))
asset('bridge',
 line('M-92 -25Q0 -133 92 -25',wood,10)+
 line('M-92 -25Q0 -133 92 -25',rail,7.8)+
 line('M-92 -28Q0 -134 92 -28','#ffe7a9',1.6)+
 repeat(5,i=>{
   const x=(i-2)*30,y=-79+x*x*.0064
   return at(x,y,1,box(-3.1,-3,6.2,32,2,bark,wood,1.2))
 })+
 path('M-101 -9C-55 -78 55 -78 101 -9L98 -1Q0 -64 -98 -1Z',rail,wood,2.6)+
 repeat(11,i=>{
  const x=(i-5)*16,y=-59+91*(x/146)**2
  return line('M'+x+' '+y+'l'+x*.12+' 20','#c77529',1.35)+
         line('M'+(x+1.9)+' '+y+'l'+x*.12+' 20','#ffeaa3',1.35)
 })+
 path('M-100 -10Q0 -96 100 -10L98 1Q0 -76 -98 1Z',rail,wood,2.5)+
 line('M-95 -11Q0 -90 95 -11','#ffdb82',2.1)+
 both(s=>at(0,0,s+' 1',
  [32,88].map((x,i)=>at(x,i?-1:-36,1,
   box(-6,-50,12,52,4,bark,wood,1.9)+box(-8,-44,16,7,3,rail,wood,1.7)+
   oval(0,-51,7.4,7.4,wood)+oval(0,-51,6.1,6.1,rail)+oval(-2,-54,2.4,1.4,ivory)+
   line('M-3 -34V-10','#ffcf70',1.5))).join('')+
  use('tuft',95,2,.62)+use('tuft',76,1,.42)+use('flowerHead',89,-8,.16))))
asset('lily',
 path('M-18 0C-18 -11 18 -11 18 0C18 5 4 9 1 7L-3 0L-1 7Q-17 7 -18 0Z',lime,'#65960e',1.2)+
 path('M-16 -1Q-8 -9 12 -4Q-4 -6 -16 -1','#faff87'))
asset('pond',
 both(s=>at(0,0,s+' 1',use('tuft',86,-28,.86)+use('sprig',54,-30,.84)))+
 path('M-143 -3C-126 -56 116 -58 143 -5C174 56 -168 58 -143 -3Z',gradient('pondBank','#8cc62b','#70ad18','#c3e635'),'#73a51b',2)+
 oval(0,-2,134,34,'#538d2f')+oval(0,1,133,33,gradient('pondBlue','#18aca9','#4cdbd5','#9ff9df'))+
 line('M-112 8C-167 -40 151 -42 111 5M-96 14Q-35 40 61 23','#b5fff299',2.8)+
 path('M-56 -12Q2 -17 49 -11Q17 -8 -56 -12M-11 -24H29L26 -13H-9M-67 14Q-42 10 -27 15Q-52 20 -67 14','#dffff977')+
 oval(-3,1,34,2.6,'#e5fff88c')+oval(12,7,14,1.2,'#e5fff893')+
 use('lily',-70,-7,.95,5)+use('lily',72,-2,.86,-4)+
 both(s=>at(0,0,s+' 1',use('tuft',127,9,.65)+use('stone',111,19,.57)+
 use('tuft',86,24,.51)+use('flowerHead',128,6,.208,-5))))

const plaster=glow('stucco','#fffef2','#fff2ce','#ffcd90',.49,.53,.58)
const glass=gradient('glass','#11baba','#64e3d2','#30c0cf')
const gold=gradient('reed','#fff775','#ffda41','#ffa912')
asset('window',
 oval(0,0,12.5,12.5,'#fff9dc')+oval(0,0,11.7,11.7,'#b66024')+oval(0,0,10,10,glass)+
 path('M-9 -3Q-7 -10 2 -9L-7 2ZM1 -2L4 -5L-3 8','#cbfff8a3')+
 line('M-10 0H10M0 -10V10','#bc6726',1.8))
asset('door',
 path('M-18 0V-27C-17 -51 17 -51 18 -27V0Z',rail,wood,1.6)+
 path('M-14 0V-26C-13 -45 13 -45 14 -26V0Z',bark,wood,1.5)+
 line('M-6 -35L-6 -2M4 -36V-2','#b66728',1.1)+
 line('M-12 -26Q-11 -38 2 -37','#ffcb68',1.2)+use('bolt',9,-16,1.4))
asset('thatch',
 path('M-14 -1Q-12 -18 2 -24L20 -23Q11 -15 8 -5Q4 7 -10 5Q-15 4 -14 -1Z',gold,'#d97b17',1.25)+
 path('M-11 1Q-9 -17 8 -21Q-5 -14 -11 1','#fffc9c')+
 path('M-8 3Q2 3 6 -9Q5 2 -8 3','#f08e14'))
asset('cottage',
 box(-46,-97,16,36,4,bark,wood,1.8)+box(-49,-101,22,9,3,rail,wood,1.7)+
 path('M-64 -2L-62 -50L26 -87L58 -51L61 -1Z',plaster,wood,2)+
 path('M-61 -55L28 -85L58 -46L57 -35Q37 -62 28 -66Q9 -35 -2 -33Q-36 -37 -61 -32Z','#e1984466')+
 use('door',27,-1,1.08)+use('window',-32,-28,1.21)+
 oval(28,-61,6,6,'#c8742f')+oval(28,-61,4.7,4.7,glass)+
 line('M-60 -55Q-34 -100 27 -89','#ce6b1c',4)+
 path('M-73 -51Q-58 -83 -34 -87L25 -91Q31 -92 36 -84L66 -48Q69 -39 61 -42L28 -76L1 -43Z',gold,'#ba631d',2.2)+
 repeat(4,i=>use('thatch',-57+i*18,-48,1.17))+
 repeat(4,i=>use('thatch',-44+i*17,-68,'1 .84'))+
 line('M-47 -83Q-21 -91 27 -89Q33 -89 40 -78','#fff68a',2)+
 [-57,-42,-26,-11,51].map((x,i)=>at(x,0,1,box(-7,-9-i%2*3,15,10+i%2*3,3,'#f4c485','#cc8841',1.15)+line('M-5 -7H2','#ffe4ae',1.5))).join('')+
 use('tuft',-65,0,'-.68 .68')+use('tuft',57,0,.54)+box(-47,-18,31,5,2,rail,wood,1)+use('tuft',-29,-13,.36)+
 use('flowerHead',-39,-17,.105)+use('flowerHead',-23,-18,.112)+use('flowerHead',-63,-7,.17))
asset('sailcloth',
 path('M-3 -6L-14 -55Q-15 -60 -10 -60H10Q15 -60 14 -55L3 -6Z',rail,wood,1.8)+
 path('M-2 -12L-11 -56H11L2 -12Z','#fff1c2','#da832e',1.2)+
 line('M-8 -43H8M-5 -29H5','#ffc46a',1.3)+line('M-12 -55L-5 -21','#ffdf86',1.2))
asset('mill',
 path('M-39 -2Q-27 -38 -25 -82H25Q26 -50 39 -2Z',plaster,wood,2)+
 path('M-25 -76L-26 -64Q0 -72 26 -64L25 -80Z','#d4833959')+
 use('door',0,0,.74)+use('window',0,-47,.89)+
 path('M-31 -74Q0 -129 31 -74Q34 -68 28 -69Q0 -75 -28 -69Q-33 -68 -31 -74Z',gradient('topRoof','#ffb651','#ea6327'),wood,2)+
 line('M-22 -82Q-10 -98 0 -97','#ffdb82',2.3)+
 repeat(4,i=>use('sailcloth',0,-82,1,45+i*90))+
 oval(0,-82,10,10,wood)+oval(0,-82,8.6,8.6,bark)+use('bolt',0,-82,2.8)+
 both(s=>at(0,0,s+' 1',box(22,-29,8,4,1,'#f1bd7e')+box(17,-24,7,4,1,'#f1bd7e')+
 use('tuft',41,1,.77)+use('flowerHead',33,-9,.155))))
