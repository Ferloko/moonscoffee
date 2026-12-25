import {price,money,options,defaults} from './dist/prices.js'
import {club,homeclub,giftPromo,gifts} from './loyalty.mjs'
import fs from 'node:fs'
import {categories,products,product,byRef,guides} from './dist/data.js'
import {mark,logo,icon,link,image,grid,filterBar,search,faq,questions,favorite} from './dist/ui.js'
const select=(...ids)=>ids.map(byRef)
const groups=[
 ['Bebidas',[['Toda la carta','/carta/'],...Object.entries(categories).slice(0,7).map(([id,t])=>[t,'/carta/?tipo='+id])]],
 ['Para acompañar',[...Object.entries(categories).slice(7).map(([id,t])=>[t,'/carta/?tipo='+id]),['Especiales','/tienda/'],['Guías de café','/guias/']]],
 ["Moon’s Coffee",[['La casa','/historia/'],['El local','/locales/'],['Moon’s Club','/club/'],['Gift Cards','/gift-cards/'],['Mi bebida ideal','/test/'],['Carrito','/carrito/'],['Mis favoritos','/favoritos/'],['Ayuda','/ayuda/']]]
]
const directory=groups.map(([name,links])=>`<div class="directory"><p class="micro">// ${name}</p>${links.map(([t,url])=>'<a href="'+url+'">'+t+'</a>').join('')}</div>`).join('')
const masthead=`<svg class="symbols" aria-hidden="true"><defs><symbol id="diagonal" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3h13v13" stroke="currentColor" fill="none" stroke-width="1.8"/></symbol></defs></svg>
<a class="skip" href="#main">Ir al contenido</a>
<header><nav><button type="button" id="menu" aria-expanded="false" aria-controls="mega"><span class="hamb"><i></i><i></i></span><span>Menú</span></button><a href="/carta/">Carta</a><a href="/club/">Club</a><a href="/gift-cards/">Gift Cards</a></nav>
<a class="word" href="/" aria-label="Moon’s Coffee, inicio">${logo}</a>
<div class="tools"><a href="/locales/">${icon('pin')}<span>El local</span></a><a href="/favoritos/" aria-label="Mis favoritos" class="favLink">${icon('heart')}</a><button id="bagBtn" aria-label="Carrito">${icon('bag')}<span>Carrito</span><b id="count"></b></button></div></header>
<div id="mega" hidden><div class="megaBody">${directory}<a class="menuAd" href="/temporada/">${image('pistachio')}<span>Colección pistacho</span></a></div></div>`
const footer=`<footer class="dark"><div class="directory"><a href="/" aria-label="Moon’s Coffee, inicio">${logo}</a><p class="micro">Portola Drive<br>Rockford Hills</p></div>${directory}<div class="legal"><span>© 2026 Moon’s Coffee · Rockford Hills</span><a href="/equipo/">Acceso de trabajadores</a><a href="/ayuda/#privacidad">Privacidad</a><a href="#main">Volver arriba</a></div></footer>
<dialog id="drawer" aria-labelledby="drawerTitle"><div class="row"><h2 id="drawerTitle">Carrito</h2><button id="close" aria-label="Cerrar">×</button></div><div id="panel"></div></dialog><div id="notice" role="status"></div>`
let count=0
function page(route,title,body,desc='Explora la carta de Moon’s Coffee en Portola Drive, Rockford Hills. Horario variable de 15:00 a 23:00.'){
 const dir='dist/'+route
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — Moon’s Coffee</title><meta name="description" content="${desc}">
<meta name="theme-color" content="#1c100b"><link rel="icon" href="/assets/moon.png">
<link rel="preload" href="/assets/sans.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/allura.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/loyalty.css"><link rel="stylesheet" href="/shop.css">${route==='pago'?'<link rel="stylesheet" href="/confirmation.css">':''}<script type="module" src="/app.js"></script>${!route?'<script type="module" src="/home.js"></script>':''}
</head><body class="${route?'inner':'home'}" data-page="${route}">${masthead}<main id="main">${body}</main>${footer}</body></html>`)
 count++
}
const kicker=s=>'<p class="micro">// '+s+'</p>'
const headline=(a,b)=>'<h1>'+a+' <em>'+b+'</em></h1>'
const aside=(type,title,desc,path,cta)=>`<div class="copy reveal">${kicker(type)}<h2>${title}</h2><p>${desc}</p>${link(path,cta)}</div>`
const photo=(id,alt)=>'<div class="scenePhoto">'+image(id,alt,false)+'</div>'
const feature=(kind,src,alt,...args)=>`<section class="feature ${kind}">${photo(src,alt)}${aside(...args)}</section>`
const promo=feature('season','pistachio','Pistachos y granos de café','Especiales de Moon’s','Todo al<br><em>pistacho.</em>','Corto, helado o batido. Explora las siete versiones de pistacho de nuestra carta.','/temporada/','Descubrir la colección')
const beanQuiz=feature('quizAd','journal1','Granos de café','El test de Moon’s','¿Cuál es<br>tu <em>bebida?</em>','Tres preguntas para encontrar una bebida de la carta según tus gustos.','/test/','Hacer el test')
const favs=select(5938,6055,7765,6049)
const take=fs.readFileSync('take.html','utf8').replace('{{logo}}',logo).replace('{{matcha}}',image('iced6'))
page('','Café en Rockford Hills',fs.readFileSync('hero.html','utf8')+`
<section class="shelf" id="carta"><div class="ghost" aria-hidden="true">Moon’s</div><div class="reveal">${kicker('Nuestra carta')}<div class="row shelfHead"><h2>Favoritos<br>de la casa</h2>${link('/carta/','Ver toda la carta')}</div></div>${grid(favs)}</section>
${promo}
<section class="homeStores">
<div class="reveal">${kicker('Portola Drive')}<h2>Rockford<br><em>Hills.</em></h2>${link('/locales/','Conocer el local')}</div>
<div class="clock"><svg id="dial" viewBox="0 0 500 500" aria-hidden="true"></svg><div class="photo">${image('iced1')}</div></div>
<div class="places"><p class="micro">Horario variable</p><strong>15:00 — 23:00</strong></div>
</section>
<section class="dark story"><div class="glow"></div><canvas id="storyArt" aria-hidden="true"></canvas>
<div class="reveal">${kicker('Moon’s Coffee')}<h2>La ciudad no para.<br>Tu café te da<br>un <em>respiro.</em></h2></div>
<div class="about"><p>¿Café para ti y un premio para tu gato? Busca el emblema de Moon’s en Portola Drive. También tenemos un rincón de la carta para ellos.</p>${link('/carta/?tipo=gatos','Ver el rincón felino')}</div></section>
${homeclub}${giftPromo}`+take)
page('carta','La carta',`<section class="listing"><div class="row">${headline('La','carta')}${search('search','Buscar en la carta')}</div>
${filterBar()}<p class="micro" id="visibleCount" aria-live="polite"></p><div id="results">${Object.entries(categories).map(([id,label])=>`<div class="group" data-group="${id}"><h2>${label}</h2>${grid(products.filter(p=>p.cat===id))}</div>`).join('')}</div>
<div class="empty" hidden><h2>Sin resultados</h2><p>Prueba otro nombre o explora toda la carta.</p><button class="under" id="resetSearch">Ver todo</button></div></section>`+beanQuiz)
page('favoritos','Mis favoritos',`<section class="listing">${headline('Mis','favoritos')}<div id="saved"></div></section>`+promo)
page('temporada','Especiales de pistacho',`<section class="feature season"><div class="copy">${kicker('La colección')}${headline('Sabor a','pistacho')}<p>Desde el Pistachio Cortado hasta el Pistachio Cream Cold Brew. Siete formas de pedir tu sabor favorito.</p>${link('#sabores','Ver las bebidas')}</div>${photo('pistachio','Café y pistachos')}</section><section class="shelf" id="sabores">${kicker('La carta')}<h2>Los siete<br>de pistacho</h2>${grid(products.filter(p=>p.name.includes('Pistachio')))}</section>`+homeclub)
const mood=(title,ids)=>`<section class="shelf paired"><h2>${title}</h2>${grid(select(...ids))}</section>`
page('tienda','Especiales de la casa',`<section class="feature warm"><div class="copy">${kicker('Especiales de la casa')}${headline('Solo en','Moon’s')}<p>Conoce las creaciones que llevan nombre propio en nuestra carta.</p>${link('#recetas','Ver las recetas')}</div><div class="sealArt">${mark}</div></section>
<div id="recetas">${mood('Con firma propia',[7765,6086,6049,6085])}</div>`+promo+mood('La hora del matcha',[5982,5979,5981,5955])+mood('Algo dulce',[6421,6024,6028,6016])+beanQuiz)
for(const p of products){
 const similar=products.filter(o=>o.cat===p.cat&&o!==p)
 const related=p.cat==='gatos'?similar:[...similar,...favs.filter(o=>!similar.includes(o)&&o!==p)].slice(0,4)
 const model=p.img.startsWith('warm')||['shake0','iced1','iced3'].includes(p.img)
 page('carta/'+p.id,p.name,`<section class="pdp" data-item="${p.id}"><div class="portrait">${image(p.img,p.name,false)}${model?'<canvas id="pack" hidden role="img" aria-label="Modelo de Moon’s Coffee en 3D"></canvas><button type="button" class="under" id="toggle3d" data-shape="'+(p.img.startsWith('warm')?'bag':'cup')+'">Ver '+(p.img.startsWith('warm')?'bolsa ':'')+'en 3D</button>':''}${favorite(p)}</div><div class="config">
 <a class="micro" href="/carta/?tipo=${p.cat}">${icon('down')}${categories[p.cat]}</a><h1 class="${p.name.length>24?'long':''}">${p.name}</h1>
 <p>${p.desc}</p>${p.note?'<p class="author">'+p.note+'</p>':''}
 <form id="config"><strong class="unitPrice" id="unitPrice">${money(price(p))}</strong> <small>por unidad</small>
 <div class="choices">${Object.entries(options(p)).map(([k,choices])=>`<label>${({size:'Tamaño',milk:'Leche',foam:'Espuma'})[k]}<select name="${k}">${Object.entries(choices).map(([name,cost])=>`<option value="${name}" ${defaults(p)[k]===name?'selected':''}>${name}${cost?' ('+(cost>0?'+':'−')+money(Math.abs(cost))+')':''}</option>`).join('')}</select></label>`).join('')}</div><label class="custom">Notas para mi pedido<input type="text" id="custom" maxlength="120" placeholder="Opcional"></label><div class="row buy"><div class="stepper"><button type="button" data-step="-1" aria-label="Reducir cantidad">−</button><output>1</output><button type="button" data-step="1" aria-label="Aumentar cantidad">+</button></div><button class="primary">Añadir al carrito <span id="linePrice"></span></button></div></form>
 ${faq([questions[3],questions[2]])}</div></section>
 <section class="shelf paired">${kicker('Sigue explorando')}<h2>También te gustará</h2>${grid(related)}</section>`,p.desc)
}
page('locales','Portola Drive',`<section class="feature warm"><div class="copy">${kicker('Moon’s Coffee')}${headline('Portola','Drive')}<p>Portola Drive, Rockford Hills</p><dl><div><dt>Horario variable</dt><dd>15:00 — 23:00</dd></div></dl>${link('/carta/','Explorar la carta')}<small>Imagen ilustrativa del local.</small></div>${photo('location','Recreación de Moon’s Coffee en Portola Drive')}</section>`+beanQuiz)
page('historia','La casa',`<section class="feature warm"><div class="copy">${kicker('La casa')}${headline('Moon’s','Coffee')}<p>El gato de la taza te da la bienvenida a Portola Drive. La tarde empieza con un café y puede acabar con un frappé de chocolate y un premio para tu gato.</p>${link('/locales/','Ubicación y horario')}</div><div class="sealArt">${mark}</div></section>`+
feature('','journal1','Granos de café','Recetas de la casa','Con nombre<br><em>propio.</em>','Louisa Rowe firma el batido de piña y el brownie con nueces. Dana Wichsand aporta el Iced Jamaican Tea y Maelis Strixmore, un bocata de jamón, tomate y aceite de oliva.','/tienda/','Conocer las recetas')+homeclub)
page('guias','Guías de preparación',`<section class="guide"><div class="method">${kicker('Moon’s en casa')}${headline('Cómo','prepararlo')}<div class="tabs">${guides.map(([g],i)=>'<button data-method="'+i+'">'+g+'</button>').join('')}</div><div id="recipe"></div></div>
<div class="timer dark">${image('journal3','Café de filtro',false)}<div>${kicker('Tiempo de preparación')}<output id="elapsed">03:00</output><div><button id="start">Empezar</button><button id="reset">Reiniciar</button></div></div></div></section>`+beanQuiz)
page('test','Encuentra tu bebida',`<section class="feature quiz warm"><div class="copy" id="quiz" aria-live="polite"></div>${photo('journal1','Granos de café tostados')}</section>`)
page('club','Moon’s Club',club,'Suma estrellas, descubre los premios y consulta tu tarjeta de Moon’s Club en esta demostración.')
page('gift-cards','Gift Cards',gifts,'Crea una invitación ilustrada de Moon’s Coffee y compártela con quien quieras.')
page('ayuda','Preguntas frecuentes',`<section class="steps">${kicker('Ayuda')}${headline('Preguntas','frecuentes')}${faq(questions)}<div id="privacidad"><h3>Privacidad y datos locales</h3><p>Al pagar, usa solo datos de tu personaje. Guardamos el pedido y el estado del pago hasta 30 días en el sistema de pedidos. El local puede recibir una copia por correo para prepararlo. Si respondes a la encuesta, guardamos tus valoraciones y el comentario junto con la referencia del pedido durante 30 días. La autorización se realiza en Fleeca. Al borrar los datos del navegador también pierdes acceso al comprobante local. Puedes eliminar las tarjetas, las estrellas, el último pedido, los favoritos, y la bolsa de este dispositivo.</p><button id="clear" class="under">Borrar mis datos</button></div></section>`)
for (const [i,[path,title,end]] of [['carrito','Tu','carrito'],['checkout','Tu','pedido'],['pago','Tu','pago']].entries()) {
 page(path,title+' '+end,`<section class="purchase">
 <ol class="progress">${['Carrito','Entrega y pago','Confirmación'].map((label,j)=>`<li ${i===j?'aria-current="step"':''}><span>${i>j?'✓':j+1}</span>${label}</li>`).join('')}</ol>
 ${headline(title,end)}<div id="purchase" aria-live="polite">Cargando tu pedido…</div></section>`)
}
console.log(count+' páginas creadas')
