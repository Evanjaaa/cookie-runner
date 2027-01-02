const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const path=(d,f,s='none',w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const oval=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>'
const box=(x,y,w,h,r,f,s='none',k=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>'
const group=(t,c,o=1)=>'<g opacity="'+o+'" transform="'+t+'">'+c+'</g>'
const at=(x,y,k,c,a=0,o=1)=>group('translate('+x+' '+y+') rotate('+a+') scale('+k+')',c,o)
const use=(id,x=0,y=0,k=1,a=0,o=1)=>at(x,y,k,'<use href="#'+id+'"/>',a,o)
const grad=id=>'url(#'+id+')'
const defs={}
function gradient(id,...cs){defs[id]='<linearGradient id="'+id+'" x2="0" y2="1">'+cs.map((c,i)=>'<stop offset="'+i/(cs.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';return grad(id)}
const asset=(id,c)=>{defs[id]='<g id="'+id+'">'+c+'</g>'}
const line=(d,c,w=1)=>path(d,'none',c,w)
const both=f=>f(1)+f(-1)
function glow(id,a,b,c,x=.3,y=.2,r=.85){
 defs[id]='<radialGradient id="'+id+'" cx="'+x+'" cy="'+y+'" r="'+r+'"><stop stop-color="'+a+'"/><stop offset=".7" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>'
 return grad(id)
}
function across(id,...cs){
 gradient(id,...cs)
 defs[id]=defs[id].replace('x2="0" y2="1"','x2="1" y2="0"')
 return grad(id)
}
const wood='#944619', ink='#557a13', honey='#a15410', ivory='#fff6bf'
const rail=gradient('rail','#ffdf95','#f9ab4e','#dc792c')
const bark=across('bark','#bd6523','#ffa942','#ed903a','#b55724')
const lime=gradient('lime','#e7f636','#a9d30d','#659a11')
const leaf=gradient('leaf','#b9e424','#6aa515','#356d15')
const fruit=glow('fruit','#fffa69','#ffdd0c','#ffb506')
export {repeat,path,oval,box,group,at,use,grad,defs,gradient,asset,line,both,glow,across,wood,ink,honey,ivory,rail,bark,lime,leaf,fruit}
