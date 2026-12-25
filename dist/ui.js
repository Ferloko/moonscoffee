import {price,money} from './prices.js'
import {categories} from './data.js'
const icons={
  bag:'<path d="M4 7h16l1 15H3L4 7Z M8.5 9V5a3.5 3.5 0 0 1 7 0v4"/>',
  heart:'<path d="M12 21 3.5 12.5C-2.6 6.2 6.6-1.3 12 5.5c5.4-6.8 14.6.7 8.5 7Z"/>',
  search:'<circle cx="10" cy="10" r="7.3"/><path d="m15.5 15.5 6 6"/>',
  pin:'<path d="M12 22S4.3 14 4.3 9a7.7 7.7 0 1 1 15.4 0C19.7 14 12 22 12 22Z"/><circle cx="12" cy="9" r="2.7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  cup:'<path d="M3 8h15v5a7.5 7.5 0 0 1-15 0ZM18 9h1a3 3 0 0 1 0 6h-1M7 5V2m4 3V2m4 3V2"/>',
  plus:'<path d="M12 3v18M3 12h18"/>',
  tick:'<path d="m4 12 5.5 6 11-13"/>'
}
export const icon=s=>`<svg viewBox="0 0 24 24" class="ico ${s}" aria-hidden="true">${icons[s]}</svg>`
export const mark='<img class="mark" src="/assets/moon.png" alt="">'
export const logo=`<span class="brand">${mark}<span>Moon's Coffee</span></span>`
export const link=(url,title)=>`<a href="${url}" class="under">${title}<svg aria-hidden="true"><use href="#diagonal"/></svg></a>`
export function image(name,alt='',lazy=true){
 const img=`<img src="/assets/${name}.webp" alt="${alt}" ${lazy?'loading="lazy"':''} decoding="async">`
 const series=name.match(/^(warm|iced|shake|pina)/)?.[0]
 if(!series)return img
 return `<span class="drink print-${series} img-${name}">${img}${mark}</span>`
}
export const favorite=p=>`<button type="button" class="favorite" data-heart="${p.id}" aria-label="Guardar ${p.name} en favoritos" aria-pressed="false">${icon('heart')}</button>`
export const tile=p=>`<article class="tile" data-cat="${p.cat}" data-id="${p.id}">${favorite(p)}<a href="${p.url}"><div class="tilePhoto">${image(p.img)}</div><div class="tileText"><div><h3>${p.name}</h3><span>${categories[p.cat]} · <b>${money(price(p))}</b></span></div>${icon('plus')}</div></a></article>`
export const grid=arr=>'<div class="grid">'+arr.map(tile).join('')+'</div>'
export const filterBar=()=>`<div class="filters"><div class="tabs"><button data-filter="all" aria-pressed="true">Todo</button>${Object.entries(categories).map(([k,t])=>'<button aria-pressed="false" data-filter="'+k+'">'+t+'</button>').join('')}</div></div>`
export const search=(id,text)=>`<label class="searchbox">${icon('search')}<input id="${id}" type="search" placeholder="${text}" aria-label="${text}"></label>`
export const questions=[
 ['¿Puedo hacer un pedido aquí?','Añade productos al carrito, elige cómo recibirlos y autoriza el pago en Fleeca cuando esté disponible. El Club y las Gift Cards son simulaciones independientes.'],
 ['¿Dónde está Moon’s Coffee?','Estamos en Portola Drive, Rockford Hills. El horario es variable dentro de la franja de 15:00 a 23:00.'],
 ['¿Dónde consulto ingredientes y alérgenos?','Las imágenes y descripciones son orientativas. Si tienes alergias o necesitas adaptar una bebida, pregunta en barra antes de pedir.'],
 ['¿Dónde veo los precios?','Los precios son dólares de GTA World. El carrito desglosa el impuesto del 8,75 %, la entrega a domicilio y el redondeo al dólar más cercano para Fleeca.'],
 ['¿Cómo funciona el club?','Activa tu tarjeta con un pago único de $500 en Fleeca y suma una estrella por bebida comprada en tienda. Canjea 4 por una pieza de panadería, 8 por una bebida o 12 por una bebida y un postre.'],
 ['¿Dónde se guarda mi selección?','Tus favoritos, la bolsa, los códigos de las tarjetas, la clave del Club y el último pedido simulado se guardan en este navegador. Puedes borrar los datos locales desde Ayuda. Las invitaciones guardadas en Supabase se conservan. Las estrellas se guardan en el servidor. Guarda los códigos privados y la clave de recuperación antes de borrar tus datos.']
]
export const faq=rows=>rows.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')
