import {studio,loadArt} from "./scene.js"
const $=s=>document.querySelector(s),drawer=$("#drawer"),mobile=matchMedia("(max-width:760px)"),reduced=matchMedia("(prefers-reduced-motion:reduce)")
const clock=$('#dial')
for(let i=0;i<60;i++){
  let a=i*Math.PI/30
  clock.innerHTML+='<path d="M250 13v'+(i%5?9:20)+'" stroke="currentColor" opacity="'+(i%5?.42:1)+'" stroke-width="'+(i%5?1:2)+'" transform="rotate('+i*6+' 250 250)"/>'
  if(i%5===0)clock.innerHTML+='<text x="'+(250+187*Math.sin(a))+'" y="'+(250-187*Math.cos(a))+'" font-family="Mono" font-size="31" dominant-baseline="central" text-anchor="middle">'+(i/5||12)+'</text>'
}
const hero=$('.hero'),story=$('.story'),tip=$('.tip'),circle=$('.clock'),end=$('.takeaway')
let x=0,y=0,tx=0,ty=0,current='',dirty=true,first,second
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||mobile.matches||drawer.open)return
  const u=e.clientX/hero.clientWidth
  tx=u-.5;ty=e.clientY/innerHeight-.5
  const hit=e.target.closest('.latte')?'cup':e.target.closest('.roast')?'bag':''
  if(hit!==current){
    current=hit
    if(hit)tip.innerHTML=hit==='cup'?'// En barra<b>Frappuccino de caramelo</b>Ver en la carta':"// La casa<b>Moon’s Black Coffee</b>Ver en la carta"
    tip.classList.toggle('visible',!!hit)
  }
})
document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;current='';tip.classList.remove('visible')})
function resize(){
  hero.classList.remove('rendered');first?.resize(hero.clientWidth,hero.clientHeight)
  second?.resize(story.clientWidth,story.clientHeight)
  dirty=true
}
addEventListener('resize',resize)
function scroll(){
  dirty=true

  tip.classList.remove('visible');current=''
  if(reduced.matches)return
  const box=circle.getBoundingClientRect(),h=innerHeight,loc=(h*.5-box.top-box.height*.5)/h
  if(Math.abs(loc)<1.6)circle.querySelector('.photo').style.transform='translateY('+(-loc*17)+'%) rotate('+loc*58+'deg)'
  const t=end.getBoundingClientRect().top/h
  $('.ticket').style.transform='translateY('+(-100*clamp((t-.14)/.77))+'%)'
  $('.bistro').style.transform='translateY('+clamp(t*11,-11,11)+'%)'
  if(scrollY<hero.offsetHeight){
    $('.intro').style.translate='0 '+scrollY*.08+'px'
    $('.glow').style.translate='0 '+scrollY*.2+'px'
  }
}
addEventListener('scroll',scroll,{passive:true});scroll()
let last=0,origin=0
function render(ms){
  requestAnimationFrame(render)
  if(document.hidden||drawer.open||document.body.classList.contains("show-menu"))return
  const reduce=reduced.matches
  if(reduce&&!dirty)return
  if(ms-last<(first.accelerated?15:40)&&!dirty)return
  if(!origin)origin=ms
  const delta=Math.min(80,ms-last);last=ms;dirty=false
  const t=reduce?0:(ms-origin)*.001,mob=mobile.matches
  const lerp=1-Math.exp(-delta/155)
  x=reduce?0:x+(tx-x)*lerp;y=reduce?0:y+(ty-y)*lerp
  if(scrollY<hero.offsetHeight){
    const w=hero.clientWidth,h=hero.clientHeight,s=reduce?0:scrollY/h
    const size=mob?Math.min(w*.78,h*.437):Math.min(w*.535,h*.754)
    const cup=mob?size*.73:size*.71
    const bagX=mob?w*.727:w*.805,bagY=mob?h*.656:h*.497
    const cx=mob?w*.334:bagX-size*.418,cy=mob?h*.753:h*.608
    first.start()
    first.draw('bag',bagX-x*size*.061,bagY+(Math.sin(t*1.09)*.012+s*.12-y*.042)*size,size,.057+y*.18,-.31+x*.37-s*.25,-.149+.025*Math.cos(t*.84)+s*.16,0)
    first.draw('cup',cx+x*cup*.115,cy+(Math.cos(t*1.24)*.021-s*.28+y*.08)*cup,cup,.293+y*.19+s*.18,.052+x*.7+s*.7,.217+Math.sin(t*.94)*.038-s*.39,3500)
    if(!mob){
      const beans=[[.498,.233,.054,1.07],[.7,.875,.065,-.93],[.409,.765,.036,.61],[.96,.192,.039,-.5]]
      beans.forEach(([a,b,c,d],i)=>first.draw('bean',a*w+size*(.022*Math.sin(t*.71+i)+x*c*2),b*h+size*(.016*Math.cos(t+i*2)+y*c*2-s*c*5),c*size,.25*Math.sin(t*.62+i),.34*Math.cos(t*.85+i)+x,d+t*.19,4500))
    }
    first.end()
    if(!hero.classList.contains('rendered'))hero.classList.add('rendered')
    if(!hero.dataset.sized||s>0||hero.dataset.sized!==w+"-"+h){
      const left=$('.latte'),right=$('.roast')
      left.style.cssText='left:'+cx+'px;top:'+(cy-s*.28*cup)+'px;width:'+cup*.78+'px;height:'+cup+'px'
      right.style.cssText='left:'+bagX+'px;top:'+(bagY+s*.12*size)+'px;width:'+size*.54+'px;height:'+size*.97+'px'
      hero.dataset.sized=s>0?'':w+'-'+h
    }
  }
  const box=story.getBoundingClientRect()
  if(box.top<innerHeight*1.12&&box.bottom>0){
    if(!second){second=studio($('#storyArt'),brandMark,art);second.resize(box.width,box.height)}
    const w=box.width,h=box.height,p=reduce?0:clamp((innerHeight-box.top)/(innerHeight+h))-.5
    second.start()
    for(let i=0;i<(mob?19:38);i++){
      let dx=(i*.61803+.15)%1,dy=(i*.317+.33)%1
      const size=(.024+.036*(i%8)/7)*Math.min(900,h)
      if((dx<.61&&dy<.38)||(dx>.49&&dy>.62)||mob&&(dy>.75||dy<.31))continue
      second.draw('bean',dx*w+x*size,dy*h+size*(Math.sin(i+t)*.43-7*p),size,i+.24*t,i+t*.37,i*4+p*4,-2800)
    }
    second.draw('cup',w*(mob?.45:.284)+x*50,h*((mob?.54:.758)-p*.57)+14*Math.sin(t),mob?Math.min(w*.61,h*.33):Math.min(w*.32,h*.57),.3+y*.17,.1+x*.6+p*2,-.29+.07*Math.sin(t*1.3)+p*.54,0)
    second.end()
  }
}
await Promise.all(['900 60px Sans','40px Mono','80px Hand','80px Script'].map(font=>document.fonts.load(font)))
const art=await loadArt();const brandMark=$('.word img');await brandMark.decode()
first=studio($('#products'),brandMark,art);resize();requestAnimationFrame(render)
