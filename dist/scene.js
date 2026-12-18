// Product models are parametric surfaces. World units measure the height of each product.
const {sin,cos,PI,abs,pow,max,min,exp,hypot}=Math, tau=2*PI
function surface(nx,ny,point,material) {
  const verts=[], tris=[]
  for(let j=0; j<=ny; j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,p=point(u,v,i,j)
    const a=point(min(1,u+.0002),v),b=point(max(0,u-.0002),v)
    const c=point(u,min(1,v+.0002)),d=point(u,max(0,v-.0002))
    const [x,y,z]=a.map((k,l)=>k-b[l]),[X,Y,Z]=c.map((k,l)=>k-d[l])
    const normal=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],len=hypot(...normal)||1
    verts.push(...p.slice(0,3),...normal.map(q=>q/len),p[3]??u,p[4]??1-v,p[5]??1)
    if(i&&j){let n=j*(nx+1)+i;tris.push(n-nx-2,n-nx-1,n,n-nx-2,n,n-1)}
  }
  return {verts:new Float32Array(verts),tris:new Uint16Array(tris),material}
}
export async function loadArt(){
 return Promise.all(['roast','latte','ice'].map(async key=>{
   const img=new Image();img.src='/assets/'+key+'.webp';await img.decode();return img
 }))
}
function label(type,logo,art){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const bag=type==='bag', w=canvas.width=bag?1200:3072,h=canvas.height=bag?2400:1280
 ctx.drawImage(art,0,0,w,h)
 if(bag){
   // Print, foil keylines, top fold and heat seal.
   ctx.fillStyle='#062c27';ctx.fillRect(207,676,786,1022)
   for(let [inset,line] of [[10,5],[22,1.8]]){
     ctx.strokeStyle='#f5ce88';ctx.lineWidth=line;ctx.strokeRect(207+inset,676+inset,786-2*inset,1022-2*inset)
   }
   ctx.drawImage(logo,456,758,288,288)
   function text(str,y,size,font='Sans',weight=800,spacing=0,color='#fff6e6'){
    ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+font;ctx.textAlign='center'
    ctx.letterSpacing=spacing+'px';ctx.fillText(str,600+spacing/2,y);ctx.letterSpacing='0px'
   }
   text("MOON’S COFFEE",1121,58,'Sans',850,5)
   text("BLACK",1310,153,'Sans',800,11)
   text("COFFEE",1451,145,'Sans',800,9)
   ctx.fillStyle='#e6b977';ctx.fillRect(472,1507,256,4)
   text("ROCKFORD HILLS",1604,39,'Mono',400,7,'#ffdc9d')
   ctx.fillStyle='#082c22de';ctx.fillRect(266,2070,668,119)
   text("PORTOLA DRIVE",2148,44,'Mono',400,8)
   for(let x=0;x<w;x+=7){
     ctx.fillStyle='#ffefca44';ctx.fillRect(x,4,3,52);ctx.fillRect(x,h-49,3,49)
     ctx.fillStyle='#160b0840';ctx.fillRect(x+3,4,3,52);ctx.fillRect(x+3,h-49,3,49)
   }
   for(let y of [66,147,205,2330]){
    let g=ctx.createLinearGradient(0,y-18,0,y+18)
    ;['#25150500','#110a0766','#fff4dd66','#ffffff00'].forEach((s,i)=>g.addColorStop(i/3,s))
    ctx.fillStyle=g;ctx.fillRect(0,y-18,w,36)
   }
 }else{
   // Print the original emblem on the taper. Compensate for the curved surface.
   ctx.drawImage(logo,w/2-289,500,578,512)
   const g=ctx.createLinearGradient(0,0,0,h)
   for(const [p,c] of [[0,'#fffefc66'],[.016,'#37190077'],[.06,'#ffdb8d0a'],[.91,'#fff9eb00'],[.98,'#4b210f26'],[.99,'#ffffffe6'],[1,'#d69c5e44']])g.addColorStop(p,c)
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 return canvas
}
function lathe(profile,material,segments=100){
 return surface(segments,profile.length-1,(u,v)=>{
    const t=v*(profile.length-1),i=min(profile.length-2,Math.floor(t)),f=t-i
    const [r,y,a]=profile[i].map((q,j)=>q*(1-f)+profile[i+1][j]*f)
    return [r*sin(tau*(u-.5)),y,r*cos(tau*(u-.5)),u,clamp((.45-y)/.94),a]
 },material)
}
function ice(x,z,scale,tilt,yaw,roll,h){
 const rot=matrix(tilt,yaw,roll)
 // A rounded cube is projected onto a bevelled box from a unit sphere.
 return surface(44,28,(u,v)=>{
   const t=(u-.5)*tau,f=(v-.5)*PI
   let n=[sin(t)*cos(f),sin(f),cos(t)*cos(f)]
   const e=.76/max(...n.map(abs))
   let [a,b,c]=n.map(k=>k*(e+.24)*scale)
   const edge=abs(a*b)+abs(b*c)+abs(a*c)
   const shade=.78+.11*sin(a*32+b*15+c*3)+.07*sin(b*37+c*44)+.14*edge/scale**2
   return [x+a*rot[0]+b*rot[3]+c*rot[6],h+a*rot[1]+b*rot[4]+c*rot[7],z+a*rot[2]+b*rot[5]+c*rot[8],.47+.16*a/scale+.09*b/scale+.3*x,.45+.16*c/scale+.073*b/scale+.4*z,shade]
 },'ice')
}
function takeaway(){
 const parts=[
   lathe([[0,-.5,.63],[.259,-.5,.68],[.268,-.498,.93],[.274,-.487,1],[.277,-.472,1],[.376,.411,1],[.379,.44,.94],[.379,.45,1]],'cup',172),
   lathe([[.376,.432,.66],[.39,.436,.96],[.395,.441,1],[.396,.451,1],[.393,.456,1],[.387,.459,1],[.381,.457,.96],[.377,.452,1],[.377,.432,.8]],'rim',156),
   lathe([[.378,.441,.87],[.373,.435,1],[.36,.434,.93],[.356,.432,.98],[.347,.431,.85],[0,.431,.85]],'espresso',128),
   lathe([[.264,-.50,.56],[.271,-.499,.7],[.274,-.495,1],[.275,-.487,.94],[.274,-.48,.72]],'rim')
 ]
 for(let i=0;i<8;i++){
   let a=tau*i/8+.27
   parts.push(ice(.248*cos(a),.248*sin(a),.085+(i%3)*.006,.23*sin(i*4)+.12,a*1.6,.35*cos(i*3),.382+.024*cos(i*2)))
 }
 parts.push(ice(-.072,.066,.104,.26,.8,-.27,.414),ice(.096,-.061,.1,.35,.42,.3,.396))
 return parts
}
function pouch(){
  const G=(x,w)=>exp(-(x*x)/(w*w))
  function shape(u,v){
    let t=u*2-1,r=abs(t),y=v-.5
    const fold=min(1,max(0,(v-.778)/.182)),zip=min(1,max(0,(.854-v)*90)),base=min(1,v*27)
    let width=.253-.011*fold-.006*sin(PI*v)-.015*G(v-1.003,.023)*r**14-.01*r**8
    let depth=.009+(.117+.015*sin(v*PI))*(1-fold*fold*(3-2*fold))*base
    let z=depth*(1-.08*r**2-.06*r**8-.17*r**38)+.003*sin(6*v+2*t)
    z+=.0018*G(v-.899,.007)+.001*G(v-.86,.005)-.002*G(v-.907,.005)
    z+=.009*(G(v-.7+.14*(1-r),.04)-.65*G(v-.66+.14*(1-r),.02))*r**2
    z+=(.006*sin(t*19+v*9)+.002*sin(v*61+t*12))*(.18+r**6)*zip
    z+=.0027*G(v-.04,.04)*sin(t*33+v*50)
    z+=.005*G(v-.927,.018)-.004*G(v-.941,.009)+.004*sin(t*24+v*18)*r**8+.0014*sin(v*18+t*4)
    y+=.0018*sin(5*t+2*v)+.001*sin(17*t+v)*(r**6)
    return [width*t,y,z]
  }
  const pieces=[surface(68,112,shape,'bag')]
  for(const side of [-1,1]){
    pieces.push(surface(22,100,(u,v)=>{
      let [x,y,z]=shape((side+1)/2,v),f=side>0?u:1-u
      return [x+side*z*(.044*sin(f*PI)-.29*G(f-.5,.14)*v**2),y,z*(1-2*f),side>0?1-.15*f:.15*f,1-v,.85-.29*G(f-.5,.12)]
    },'side'))
  }
  pieces.push(surface(76,10,(u,v)=>{let [x,y,z]=shape(u,.028);return [x,y-.018,z*(2*v-1),0,0,.49]},'side'))
  return pieces
}
function coffeeBean(){
  return [surface(40,24,(u,v)=>{
    let t=(v-.5)*PI,a=(u-.5)*tau,x=sin(a)*cos(t),y=sin(t)
    let crack=exp(-((x+.085*sin(y*4))**2)/.007)*max(0,cos(a))
    return [.33*x,.5*y,.262*(cos(t)*cos(a)-crack*.44+.02*sin(13*a+6*t)),u,v,1-.8*crack]
  },'bean')]
}
function matrix(ax,ay,az){
  const a=cos(ax),b=sin(ax),c=cos(ay),d=sin(ay),e=cos(az),f=sin(az)
  return [e*c,f*c,-d,e*d*b-f*a,f*d*b+e*a,c*b,e*d*a+f*b,f*d*a-e*b,c*a]
}
const clamp=x=>min(1,max(0,x))
function lamps(nx,ny,nz,m,ao){
  let left=clamp(-.72*nx+.48*ny+.56*nz),edge=clamp(nx*.88+ny*.34-nz*.28)
  if(m==='black'||m==='bean'){
    const gleam=pow(clamp(-.48*nx+.44*ny+.758*nz),24)
    const strip=pow(clamp(-.6*nx+.06*ny+.797*nz),105)
    let glint=(76*gleam+87*strip+50*pow(edge,5)+24*pow(clamp(.64*nx+.32*ny+.698*nz),40)+12*pow(max(0,ny),6))*ao
    const value=(6+left*18)*ao+glint
    return m==='black'?[value*1.03,value,value*.99]:[(46+65*left)*ao+glint,(20+39*left)*ao+.82*glint,(10+22*left)*ao+.71*glint]
  }
  if(['ice','espresso','rim','cup'].includes(m)){
    const band=(x,w)=>exp(-(((nx-x)/w)**2))
    const strip=band(-.77,.07)+.75*band(.85,.045)+.28*band(-.5,.019)
    const fresnel=(1-clamp(nz))**3
    const glint=pow(clamp(-.39*nx+.52*ny+.76*nz),45)
    if(m==='cup'){
      const v=(.83+.17*left+.12*nz-.32*fresnel)*ao
      const shine=(55*strip+24*band(.63,.15)+68*fresnel)*ao
      return [255*v+shine,252*v+shine,249*v+shine]
    }
    if(m==='espresso')return [160*ao+45*left+85*strip,64*ao+32*left+72*strip,12+12*left+60*strip]
    if(m==='rim'){
      const s=ao*(63+78*left+86*fresnel+110*strip+51*max(0,ny)+110*glint)
      return [s+41,s+14,s-8]
    }
    const f=clamp(.07+.32*left+fresnel*.65+glint+strip*.14)
    const v=(.6+.38*left+.24*ny)*ao
    const k=148+84*v+90*f;return [k+16,k+3,k+22]
  }
  if(m==='side')return [145+78*left,150+73*left,146+68*left]
  if(m==='bag'){
    const light=ao*(.77+.33*left+.1*max(0,nz))
    return [255*light,254*light,252*light]
  }
  let l=(m==='side'?.57+.38*left+.13*edge:m==='cup'?.56+.485*left+.18*edge:.69+.392*left+.14*edge)*ao
  if(m==='side')return [l*245,l*225,l*204]
  return [l*255,l*253,l*250]
}
// Transform all vertices and light their normals. The same buffers work on the GPU and the CPU.
function prepare(mesh,rotation,size,x,y,offset){
  let v=mesh.verts,r=rotation
  const buffer=mesh.buffer??=new Float32Array(v.length/9*8)
  for(let i=0,k=0;i<v.length;i+=9,k+=8){
    let X=v[i],Y=v[i+1],Z=v[i+2],a=v[i+3],b=v[i+4],c=v[i+5]
    buffer[k]=x+size*(r[0]*X+r[3]*Y+r[6]*Z)
    buffer[k+1]=y-size*(r[1]*X+r[4]*Y+r[7]*Z)
    buffer[k+2]=offset+size*(r[2]*X+r[5]*Y+r[8]*Z)
    buffer[k+3]=v[i+6];buffer[k+4]=v[i+7]
    let rgb=lamps(r[0]*a+r[3]*b+r[6]*c,r[1]*a+r[4]*b+r[7]*c,r[2]*a+r[5]*b+r[8]*c,mesh.material,v[i+8])
    buffer[k+5]=rgb[0];buffer[k+6]=rgb[1];buffer[k+7]=rgb[2]
  }
  return mesh
}
function gpu(gl,textures){
  let program=gl.createProgram()
  function shader(kind,source){
    const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,`attribute vec3 position,color; attribute vec2 uv; uniform vec2 screen;
  varying vec2 coords; varying vec3 tint;
  void main(){ gl_Position=vec4(position.xy/screen*vec2(2.,-2.)+vec2(-1.,1.),-position.z/30000.,1.);coords=uv;tint=color/255.; }`)
  shader(gl.FRAGMENT_SHADER,`precision highp float;
  uniform sampler2D label; varying vec2 coords; varying vec3 tint;
  void main(){ gl_FragColor=vec4(texture2D(label,coords).rgb*tint,1.); }`)
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  for(let [key,n,offset] of [['position',3,0],['uv',2,12],['color',3,20]]){
    const i=gl.getAttribLocation(program,key)
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,offset)
  }
  const maps={}
  for(let [key,canvas] of Object.entries({...textures,plain:null})){
    const t=maps[key]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t)
    if(canvas)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  let screen=gl.getUniformLocation(program,'screen')
  return {
    start(w,h){gl.viewport(0,0,w,h);gl.uniform2f(screen,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
    draw({buffer,tris,material}){
      gl.bindTexture(gl.TEXTURE_2D,maps[material]||maps.plain)
      gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.DYNAMIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,tris,gl.STREAM_DRAW)
      gl.drawElements(gl.TRIANGLES,tris.length,gl.UNSIGNED_SHORT,0)
    },end(){}
  }
}
// Rasterizer for devices without hardware acceleration.
function software(canvas,textures){
  const ctx=canvas.getContext('2d'),maps={}
  for(let [name,c] of Object.entries(textures)){
    const small=document.createElement('canvas'),w=small.width=c.width/2,h=small.height=c.height/2
    const cx=small.getContext('2d');cx.drawImage(c,0,0,w,h)
    maps[name]=cx.getImageData(0,0,w,h)
  }
  let W,H,frame,depth
  return {
    start(w,h){
      if(w!==W||h!==H){W=w;H=h;frame=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
      frame.data.fill(0);depth.fill(-1e5)
    },
    draw({buffer:v,tris:t,material}){
      const data=frame.data,tex=maps[material],map=tex?.data,tw=tex?.width,th=tex?.height
      for(let i=0;i<t.length;i+=3){
        const a=t[i]*8,b=t[i+1]*8,c=t[i+2]*8,x=v[a],y=v[a+1],s=v[b],r=v[b+1],p=v[c],q=v[c+1]
        let d=(s-x)*(q-y)-(p-x)*(r-y)
        if(d>=0)continue
        const l=max(0,Math.floor(min(x,s,p))),right=min(W,Math.ceil(max(x,s,p)))
        const top=max(0,Math.floor(min(y,r,q))),bottom=min(H,Math.ceil(max(y,r,q)))
        for(let j=top;j<bottom;j++)for(let k=l;k<right;k++){
          const f=((k+.5-x)*(q-y)-(j+.5-y)*(p-x))/d,g=((j+.5-y)*(s-x)-(k+.5-x)*(r-y))/d,h=1-f-g
          if(f<-.0001||g<-.0001||h<-.0001)continue
          let at=j*W+k,z=h*v[a+2]+f*v[b+2]+g*v[c+2]
          if(z<depth[at])continue
          depth[at]=z
          let idx=0
          if(map)idx=4*(Math.round((h*v[a+3]+f*v[b+3]+g*v[c+3])*(tw-1))+tw*Math.round((h*v[a+4]+f*v[b+4]+g*v[c+4])*(th-1)))
          at*=4
          for(let m=0;m<3;m++)data[at+m]=(h*v[a+5+m]+f*v[b+5+m]+g*v[c+5+m])*(map?map[idx+m]/255:1)
          data[at+3]=255
        }
      }
    },end(){ctx.putImageData(frame,0,0)}
  }
}
export function studio(canvas,logo,art){
  const textures={cup:label('cup',logo,art[1]),bag:label('bag',logo,art[0])}
  textures.side=textures.bag; textures.ice=document.createElement("canvas"); textures.ice.width=textures.ice.height=900; textures.ice.getContext("2d").drawImage(art[2],0,0,900,900)
  let gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  let renderer=gl?gpu(gl,textures):software(canvas,textures)
  if(gl){
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
    canvas.addEventListener('webglcontextrestored',()=>{renderer=gpu(gl,textures);window.dispatchEvent(new Event('resize'))})
  }
  const shapes={cup:takeaway(),bag:pouch(),bean:coffeeBean()}
  let ratio=1
  return {
    resize(w,h){
      ratio=min(gl?2:1.25,devicePixelRatio,Math.sqrt((gl?4200000:1250000)/(w*h)))
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    },
    start(){renderer.start(canvas.width,canvas.height)},
    draw(name,x,y,size,ax,ay,az,z){
      const mat=matrix(ax,ay,az)
      for(let mesh of shapes[name])renderer.draw(prepare(mesh,mat,size*ratio,x*ratio,y*ratio,z))
    },
    end(){renderer.end()},
    accelerated:!!gl
  }
}
