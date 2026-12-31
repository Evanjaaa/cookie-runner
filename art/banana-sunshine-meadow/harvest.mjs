import {repeat,path,oval,box,at,use,gradient,asset,line,both,glow,across,wood,ink,honey,ivory,rail,bark,lime,leaf,fruit} from './vector.mjs'

// Woven basket. Each row tapers towards the bottom of the bowl.
const straw=gradient('straw','#ffdc86','#ffb04d','#ce6720')
const cane=glow('cane','#ffdf8d','#f9a344','#b85a1d')
const handle='M-33 -30C-25 -77 25 -77 33 -30'
asset('basket',
 line(handle,wood,7)+line(handle,straw,5)+line('M-32 -34C-24 -74 24 -74 32 -34','#ffdf94',1.3)+
 both(s=>at(19*s,-54,1,box(-2.7,-4,5.4,8,2,straw,wood,.8)+line('M-1 -3V2',ivory,.9),s*33))+
 use('bunch',-8,-42,.52,7)+use('bunch',16,-52,.67,2)+
 path('M-37 -30Q-35 0 -19 0Q0 3 19 0Q35 0 37 -30Q0 -23 -37 -30Z','#aa5319','#833d16',1.4)+
 repeat(4,row=>{
  const count=row%2?6:5, width=(68-row*5)/count
  return repeat(count,i=>{
   const t=i-(count-1)/2
   return at(t*width,-22+6.1*row-t*t*.33,1,box(-width/2,-3.35,width+.15,6.65,.75,cane,'#aa591e',.46)+
    line('M'+(-width*.35)+' -2h'+width*.55,'#ffdc8b',.7),-t*5)
  })
 })+
 line('M-37 -32C-39 -23 39 -23 37 -32',wood,8)+
 line('M-37 -32C-39 -23 39 -23 37 -32',straw,5.8)+
 line('M-38 -32Q-35 -27 22 -28','#ffdf92',1.25)+
 repeat(7,i=>at((i-3)*11,-25.4-.36*(i-3)**2,1,line('M-1 -2.8Q-2 0 0 2.8','#b76120',.8)+line('M0 -2.8Q-1 0 1 2.8','#ffd674',.7),(3-i)*-6)))
asset('bolt',oval(0,.6,2,2.1,'#ffd277')+oval(0,0,2,2,wood)+oval(0,0,1.46,rail)+oval(-.39,-.57,.75,.51,ivory))
asset('crate',
 use('bunch',22,-39,.49,8)+use('bunch',45,-45,.61,-4)+
 box(0,-29,65,29,3,'#ac5419','#7f3713',1.6)+
 
 [-25,-13].map((y,i)=>at(0,y,1,
  box(1.7,0,61.6,11.7,2,rail,'#944012',1.2)+
  line('M4 1.5Q15 .9 61 1.5','#ffe099',.84)+
  path(i?'M9 9Q19 4 47 6Q22 6 29 10Q22 6 9 9':'M7 4C22 8 40 2 51 3Q29 8 7 4','#bd5b185e')+
  use('bolt',7,6,.78)+use('bolt',58,6,.78))).join(''))
asset('peel',
 path('M27 -25C21 -8 4 -19 -2 -6Q-4 -1 3 -2Q27 -4 31 -12Q41 -3 58 -3C68 0 65 -11 55 -12Q38 -14 35 -25Z',fruit,honey,1.35)+
 path('M26 -26C22 -10 13 -13 1 -6Q-2 -3 3 -3C12 -5 23 7 30 -13C34 -3 44 3 54 -1Q60 -4 55 -5Q38 -8 35 -26Z',fruit,honey,1.25)+
 path('M2 -5C14 -10 18 0 28 -18Q23 -1 2 -5M32 -19Q44 -2 54 -4Q39 1 32 -19','#fff887')+
 line('M5 -5Q24 -3 26 -16M37 -13Q43 -5 50 -5','#fffed3',.8)+
 box(25,-30,11,6,2,bark,wood,1.3)+oval(30.5,-28,4,1.4,'#ffca5a'))
asset('stump',
 use('tuft',5,-4,'-.33 .33')+use('tuft',64,-4,.39)+
 path('M12 -35C12 -9 4 -12 0 -5Q-2 -1 6 -2L19 -3C16 3 30 2 36 -3Q59 3 56 -3Q79 1 68 -6C61 -11 59 -15 58 -35Z',bark,wood,1.6)+
 path('M17 -31Q16 -10 3 -4Q17 -4 20 -8L18 -3Q27 -11 26 -30M37 -29Q32 -8 23 -1Q32 -1 36 -6Q41 -1 55 -3Q42 -8 41 -30M52 -32Q51 -13 65 -4Q52 -6 49 -12','#a94d1e99')+
 line('M18 -25Q16 -13 9 -9M55 -24Q56 -14 62 -10','#e38a3a',1.2)+
 line('M8 -5Q17 -7 19 -13M27 -2Q34 -6 34 -15M42 -9Q45 -4 50 -4','#ad5320',.8)+
 path('M24 -30Q24 -14 14 -9Q20 -17 19 -30M29 -16Q27 -8 22 -3Q31 -6 29 -16M41 -15Q52 -3 53 -4Q44 -4 41 -15','#ffbc5d')+
 oval(35,-35,23.8,7.4,wood)+oval(35,-35,22.4,6.3,'#fff0a7')+
 oval(35,-35,19,5,'#f6a957')+oval(35,-35,17.3,4.3,'#ffdb85')+
 oval(35,-35,12,3,'#ed954c')+oval(35,-35,10,2.25,'#ffe494')+oval(35,-35,5,1.15,'#f0a34b')+
 line('M16 -32Q25 -29 34 -30','#fffaab',.8))

asset('stone',
 path('M-31 -4C-37 -14 -15 -42 8 -39C28 -37 38 -11 27 -4Q4 3 -31 -4Z',glow('stoneTint','#ffd5a8','#bf815e','#88553f'), '#894d2b',1.6)+
 path('M-30 -8Q-17 -9 -2 -17Q13 -21 21 -31C8 -18 4 -6 -7 -5Q-27 -4 -30 -8','#a0674c70')+
 path('M-29 -12C-24 -32 6 -47 21 -31Q-3 -43 -29 -12','#ffe5c2')+
 at(-9,-29,1,oval(0,0,8,2.7,'#fff0ce'),-31)+oval(-19,-22,2,1.3,'#ffe7c2'))
asset('rocks',use('stone',-12,0,.86)+use('stone',19,0,.59)+use('tuft',-38,0,'-.34 .34')+use('tuft',37,0,.33)+use('tuft',2,1,.2))
asset('flutter',
 both(s=>at(0,0,s+' 1',
  path('M0 0C5 -10 14 -14 16 -9C19 -3 14 3 10 3C15 8 10 15 5 10Q1 7 0 2Z',glow('wing','#ffbc87','#ff8859','#d94632'),'#ad3824',1.12)+
  path('M1 1C7 -8 13 -7 10 -3Q8 0 1 1','#fff29a')+path('M1 1Q12 -3 10 1Q9 3 1 1','#ffca67')+
  line('M6 -7Q15 -15 15 -6','#ffdfaa',.65)+
  path('M2 3Q6 5 10 3Q7 5 4 9Q3 8 2 3','#ffac6477')+
  oval(12.8,-7.8,.96,1,'#ffe1aa')+oval(7.4,7.2,1.67,1.43,'#ffeb8d')+
  line('M0 -2C.25 -6 1 -8 4 -9','#85411b',.68)+oval(4,-9,1,1,wood)+oval(3.9,-9.4,.42,.33,'#ffd886')))+
 oval(0,3,1.68,5.5,wood)+oval(0,3,1.05,4,bark)+oval(0,-2,2.05,2.25,wood)+oval(-.3,-2.3,1.46,1.5,bark)+oval(-.6,-3,.57,.53,'#ffcb74'))
