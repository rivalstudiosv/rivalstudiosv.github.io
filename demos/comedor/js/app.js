/* ===== Configuración: lo único que cambia por cliente ===== */
const NEGOCIO = "Comedor Doña Chepita";
const DIRECCION = "Colonia Ejemplo, Calle Principal #123, San Salvador";
const MAPA_Q = "San Salvador, El Salvador";
// 0 = domingo. [apertura, cierre] en 24 h; null = cerrado
const HORARIO = {1:[7,19],2:[7,19],3:[7,19],4:[7,19],5:[7,19],6:[7,16],0:null};
const MENU = {
  "Desayunos":[
    ["d1","Desayuno típico","Huevos, frijoles, plátano frito, queso y crema",3.5,"Más pedido"],
    ["d2","Panqueques","3 piezas con miel y mantequilla",2.75],
    ["d3","Atol de elote","Vaso grande, caliente",1.25]],
  "Almuerzos":[
    ["a1","Pollo guisado","Con arroz, ensalada y tortillas",4.5],
    ["a2","Carne asada","Con arroz, frijoles y ensalada",5.5,"Más pedido"],
    ["a3","Pescado frito","Con arroz, ensalada y tajadas",5],
    ["a4","Sopa de gallina","Con verduras, arroz y tortillas",4.75]],
  "Pupusas":[
    ["p1","Revueltas","Chicharrón, queso y frijol",0.75,"Más pedido"],
    ["p2","Queso con loroco","Hechas al momento",0.85],
    ["p3","Frijol con queso","Con curtido y salsa",0.75]],
  "Bebidas":[
    ["b1","Fresco de ensalada","Vaso grande",1],
    ["b2","Horchata","Vaso grande",1],
    ["b3","Café","Taza",0.75]]
};
// Foto de cada platillo (para el efecto al pasar el cursor); sin foto = sin efecto
const FOTO = {a1:"almuerzo",a2:"almuerzo",a3:"almuerzo",a4:"sopa",p1:"pupusas",p2:"pupusas",p3:"curtido"};
// Colores por categoría: fondo del bloque en el menú, y del ticket en la portada
const COLOR = {Desayunos:{blk:"c-maiz",tk:"#FFC72C",tt:"#16143A"},Almuerzos:{blk:"c-turq",tk:"#ffffff",tt:"#16143A"},
               Pupusas:{blk:"c-rosa",tk:"#FF86B3",tt:"#16143A"},Bebidas:{blk:"c-verde",tk:"#0C8A52",tt:"#ffffff"}};
const DEL_DIA = {1:["a1","Con arroz, ensalada y tortillas."],2:["a2","Con arroz, frijoles y ensalada."],3:["a4","Con verduras, arroz y tortillas."],
                 4:["a3","Con arroz, ensalada y tajadas."],5:["a2","El favorito del viernes."],6:["a1","Almuerzo de sábado."]};
const PAGINAS = [["index.html","Inicio"],["menu.html","Menú"],["nosotros.html","Nosotros"],["contacto.html","Contacto"]];
const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
/* ===== Utilidades ===== */
const $ = id => document.getElementById(id);
const hh = h => (h%12||12)+(h<12?" am":" pm");
const money = n => "$"+n.toFixed(2);
const wa = t => `#demo-whatsapp=${encodeURIComponent(t)}`;
const icon = (id,extra="") => `<svg class="i" aria-hidden="true" ${extra}><use href="#${id}"/></svg>`;
const TODOS = Object.entries(MENU).flatMap(([c,its])=>its.map(([id,n,d,p,tag])=>({id,n,d,p,tag,c})));
const ITEMS = Object.fromEntries(TODOS.map(x=>[x.id,x]));
const ahora = new Date(new Date().toLocaleString("en-US",{timeZone:"America/El_Salvador"}));
const dia = ahora.getDay(), hora = ahora.getHours()+ahora.getMinutes()/60, hd = HORARIO[dia];
const abierto = !!(hd && hora>=hd[0] && hora<hd[1]);
const pagina = document.body.dataset.page;

/* ===== Cabecera y pie (una sola plantilla para todo el sitio) ===== */
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="wa" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.3A9 9 0 1 0 12 3Zm4.7 12.6c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.6-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.1.2-.2.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.3 0 .5l-.4.5c-.1.2-.2.3-.1.5.2.3.8 1.3 1.7 2.1 1.1 1 2 1.3 2.3 1.5.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.5-.1l1.8.9c.2.1.3.1.4.3.1.1.1.6-.1 1.2Z"/></symbol>
<symbol id="plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="izq" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
<symbol id="der" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
</svg>`;
const enlaces = () => PAGINAS.map(([h,t])=>`<a href="${h}"${h===pagina?' aria-current="page"':""}>${t}</a>`).join("");
document.body.insertAdjacentHTML("afterbegin", SPRITE+`
<div class="curtain" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="cur" aria-hidden="true"></div>
<a class="skip" href="#main">Saltar al contenido</a>
<div class="aviso">Página de ejemplo: nombre, platillos, precios, dirección y teléfono son ficticios. Fotos vía Unsplash.</div>
<header class="hdr"><div class="wrap">
  <a class="logo" href="index.html"><b>D</b>Doña Chepita</a>
  <nav class="nav" aria-label="Principal">${enlaces()}</nav>
  <div style="display:flex;gap:.6rem;align-items:center">
    <a class="btn btn-chile mag" id="wa-top" target="_blank" rel="noopener">${icon("wa")}Pedir</a>
    <button class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false">${icon("menu")}</button>
  </div>
</div></header>
<nav class="movil" id="movil" aria-label="Menú móvil"><button class="cerrar" id="cerrar" aria-label="Cerrar menú">${icon("x")}</button>${enlaces()}</nav>`);
document.body.insertAdjacentHTML("beforeend", `
<div class="flota" id="flota" aria-hidden="true"><img alt="" width="400" height="300"></div>
<div class="barra" id="barra" role="region" aria-label="Tu pedido">
  <div class="cajon" id="cajon"></div>
  <div class="barra-in">
    <div><strong id="total">$0.00</strong><span id="cuenta"></span><button class="ver" id="ver" type="button" aria-expanded="false">Ver pedido</button></div>
    <a class="btn btn-chile" id="enviar" target="_blank" rel="noopener">${icon("wa")}Enviar pedido</a>
  </div>
</div>
<footer><div class="wrap">
  <div><strong>Doña Chepita</strong>Comida casera salvadoreña. Sitio de ejemplo creado por Rival Studio.</div>
  <div><strong>Visítanos</strong>${DIRECCION}<br><small>(dirección ficticia)</small></div>
  <div><strong>¿Quieres una página así?</strong><a href="../../index.html#contacto">Contacta a Rival Studio</a></div>
</div></footer>`);
$("wa-top").href = wa(`Hola ${NEGOCIO}, quisiera hacer un pedido.`);
const menuMovil = on => {
  $("movil").classList.toggle("on",on);
  $("burger").setAttribute("aria-expanded",on);
  document.body.style.overflow = on?"hidden":"";
};
$("burger").onclick = () => menuMovil(true);
$("cerrar").onclick = () => menuMovil(false);
$("movil").addEventListener("click",e=>{ if(e.target.closest("a")) menuMovil(false); });
addEventListener("keydown",e=>{ if(e.key==="Escape") menuMovil(false); });

/* ===== Estado y horario ===== */
const estado = $("estado");
if(estado){
  estado.className = "estado"+(abierto?"":" off");
  estado.innerHTML = `<i></i><span>${abierto?`Abierto ahora, cerramos a las ${hh(hd[1])}`:"Cerrado ahora"}</span>`;
}
if($("tablero")){
  $("tablero").classList.toggle("off",!abierto);
  $("sello-estado").textContent = abierto ? "¡Abierto!" : "Cerrado";
  $("sello-sub").textContent = abierto ? `Cerramos a las ${hh(hd[1])}` : (hd&&hora<hd[0] ? `Abrimos a las ${hh(hd[0])}` : "Te esperamos mañana desde las 7 am");
}
if($("tabla")) $("tabla").innerHTML = [1,2,3,4,5,6,0].map(d=>`<tr${d===dia?' class="hoy"':""}><td>${DIAS[d]}</td><td>${HORARIO[d]?hh(HORARIO[d][0])+" a "+hh(HORARIO[d][1]):"Cerrado"}</td></tr>`).join("");

/* ===== Pedido (se guarda en el navegador y viaja entre páginas) ===== */
let pedido = {}; try{ pedido = JSON.parse(localStorage.getItem("chepita_pedido")||"{}"); }catch{}
const redibujar = [];
function guardar(){ try{localStorage.setItem("chepita_pedido",JSON.stringify(pedido));}catch{} redibujar.forEach(f=>f()); barra(); }
function cambiar(id,delta){
  if(!ITEMS[id]) return;
  pedido[id]=Math.max(0,(pedido[id]||0)+delta); if(!pedido[id]) delete pedido[id];
  guardar();
  if(delta>0 && window.anime) window.anime.animate("#total",{scale:[1.5,1],rotate:[-6,0],duration:500,ease:"outElastic(1,.6)"});
}
function resumen(){
  const ids = Object.keys(pedido).filter(i=>ITEMS[i]);
  const n = ids.reduce((s,i)=>s+pedido[i],0), total = ids.reduce((s,i)=>s+pedido[i]*ITEMS[i].p,0);
  const lineas = ids.map(i=>`• ${pedido[i]} × ${ITEMS[i].n} (${money(pedido[i]*ITEMS[i].p)})`).join("\n");
  return {ids,n,total,link:wa(`Hola ${NEGOCIO}, quiero hacer este pedido:\n${lineas}\nTotal: ${money(total)}\n\n¿Es para comer ahí o para llevar? Mi nombre es: `)};
}
function barra(){
  const r = resumen();
  $("barra").classList.toggle("on", r.n>0);
  $("total").textContent = money(r.total);
  $("cuenta").textContent = ` ${r.n} ${r.n===1?"platillo":"platillos"}`;
  $("enviar").href = r.link;
  $("cajon").innerHTML = r.n
    ? `<h2>Tu pedido</h2><ul>${r.ids.map(i=>`<li><span>${pedido[i]} × ${ITEMS[i].n}</span><span>${money(pedido[i]*ITEMS[i].p)}</span></li>`).join("")}</ul><button class="limpiar" type="button" id="limpiar">Vaciar pedido</button>`
    : "";
  if(!r.n){ $("cajon").classList.remove("on"); $("barra").classList.remove("abierto"); $("ver").setAttribute("aria-expanded","false"); }
  const l = $("limpiar"); if(l) l.onclick = () => { pedido = {}; guardar(); };
}
$("ver").onclick = () => {
  const on = $("cajon").classList.toggle("on");
  $("barra").classList.toggle("abierto",on);
  $("ver").setAttribute("aria-expanded",on);
  $("ver").textContent = on ? "Ocultar pedido" : "Ver pedido";
};
const stepper = (id,n,q) => q
  ? `<div class="step" role="group" aria-label="Cantidad de ${n}"><button type="button" data-dec="${id}" aria-label="Quitar uno">${icon("minus")}</button><output>${q}</output><button type="button" data-add="${id}" aria-label="Agregar uno">${icon("plus")}</button></div>`
  : `<button class="add" type="button" data-add="${id}">${icon("plus")}Agregar</button>`;
document.addEventListener("click",e=>{
  const b = e.target.closest("button"); if(!b) return;
  const id = b.dataset.add||b.dataset.dec; if(!id) return;
  cambiar(id, b.dataset.add?1:-1);
  const el = document.querySelector(`[data-${b.dataset.add?"add":"dec"}="${id}"]`)||document.querySelector(`[data-add="${id}"]`);
  el && el.focus({preventScroll:true});
});

/* ===== Plato del día (sello de la portada) ===== */
const pd = DEL_DIA[dia];
if($("plato")) $("plato").innerHTML = pd
  ? `<small>Plato del día</small><b>${ITEMS[pd[0]].n}</b><button type="button" data-add="${pd[0]}">${money(ITEMS[pd[0]].p)} · Agregar</button>`
  : `<small>Hoy domingo</small><b>Descansamos</b>`;

/* ===== Home: rail de tickets con todo el menú ===== */
if($("rail")){
  const f = () => $("rail").innerHTML = TODOS.map(x=>{
    const c = COLOR[x.c];
    return `<article class="tk" style="--tc:${c.tk};--tt:${c.tt}"><span class="cat">${x.c}</span>
      <h3>${x.n}</h3><p>${x.d}</p><div class="linea"></div>
      <div class="pie"><span class="pc">${money(x.p)}</span>${stepper(x.id,x.n,pedido[x.id]||0)}</div></article>`}).join("");
  f(); redibujar.push(f);
}

/* ===== Menú completo: un bloque de color por categoría ===== */
if($("menu-lista")){
  // Los bloques y títulos se dibujan una vez; solo las filas se redibujan al cambiar el pedido
  $("menu-lista").innerHTML = Object.keys(MENU).map(c=>`
    <section class="blk cat-blk ${COLOR[c].blk}" id="c-${c}"><div class="wrap">
      <h2 data-split>${c}</h2><div class="filas" data-cat="${c}"></div>
    </div></section>`).join("");
  const f = () => document.querySelectorAll("#menu-lista .filas").forEach(box => box.innerHTML = MENU[box.dataset.cat].map(([id,n,d,p,tag])=>`<article class="fila" ${FOTO[id]?`data-foto="${FOTO[id]}"`:""}><div class="nm"><h3>${n}</h3>${tag?`<span class="tag">${tag}</span>`:""}<span class="pt"></span><span class="pc">${money(p)}</span></div><p class="ds">${d}</p>${stepper(id,n,pedido[id]||0)}</article>`).join(""));
  f(); redibujar.push(f);
}

/* ===== Contacto ===== */
if($("mapa")) $("mapa").src = `https://maps.google.com/maps?q=${encodeURIComponent(MAPA_Q)}&output=embed`;
if($("form")) $("form").onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  mostrarSimulacion(`Hola ${NEGOCIO}, soy ${f.nombre}. ${f.mensaje}`); };
barra();


function mostrarSimulacion(mensaje) {
  alert("Vista previa de WhatsApp (demo sin envío)\n\n" + mensaje);
}

document.addEventListener("click", evento => {
  const enlace = evento.target.closest('a[href^="#demo-whatsapp="]');
  if (!enlace) return;
  evento.preventDefault();
  mostrarSimulacion(decodeURIComponent(enlace.hash.slice("#demo-whatsapp=".length)));
});