/* ===== Configuración: lo único que cambia por cliente ===== */
const NEGOCIO = "Clínica Dental Sonrisa Sana";
const DIRECCION = "Edificio Ejemplo, 2.º nivel, Col. Escalón, San Salvador";
const MAPA_Q = "San Salvador, El Salvador";
// 0 = domingo. [apertura, cierre] en 24 h; null = cerrado. Citas cada hora.
const HORARIO = {1:[8,17],2:[8,17],3:[8,17],4:[8,17],5:[8,17],6:[8,12],0:null};
// [grupo, ícono, [[nombre, descripción, precio desde, duración], ...]]
const GRUPOS = [
  ["Prevención","shield",[["Consulta y valoración","Revisión completa y plan de tratamiento",10,"30 min"],["Limpieza dental","Profilaxis y remoción de sarro",25,"45 min"]]],
  ["Restauración","tooth",[["Resina (empaste)","Reparación de caries",30,"45 min"],["Extracción simple","Con anestesia local",35,"30 min"]]],
  ["Estética y ortodoncia","sparkle",[["Blanqueamiento","Una sesión en clínica",90,"1 h"],["Ortodoncia, control","Revisión y ajuste mensual",40,"30 min"]]]
];
const TODOS = GRUPOS.flatMap(g=>g[2].map(s=>({g:g[0],ic:g[1],n:s[0],d:s[1],p:s[2],t:s[3]})));
const PAGINAS = [["index.html","Inicio"],["servicios.html","Servicios"],["reservar.html","Reservar"],["contacto.html","Contacto"]];
const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
/* ===== Utilidades ===== */
const $ = id => document.getElementById(id);
const hh = h => (h%12||12)+(h<12?" am":" pm");
const wa = t => `#demo-whatsapp=${encodeURIComponent(t)}`;
const icon = (id,extra="") => `<svg class="i" aria-hidden="true" ${extra}><use href="#${id}"/></svg>`;
const ahora = new Date(new Date().toLocaleString("en-US",{timeZone:"America/El_Salvador"}));
const hoy = new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate());
const dia = ahora.getDay(), hora = ahora.getHours()+ahora.getMinutes()/60, hd = HORARIO[dia];
const abierto = !!(hd && hora>=hd[0] && hora<hd[1]);
const pagina = document.body.dataset.page;

/* ===== Cabecera y pie (una sola plantilla para todo el sitio) ===== */
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="16" fill="#1E4D43"/><path d="M9 12c0-3 3-4 7-2 4-2 7-1 7 2 0 4-2 5-2 9-1 3-3 3-3 0-1-2-4-2-4 0-1 3-3 3-3 0 0-4-2-5-2-9Z" fill="#FFD66B"/></svg>`;
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="wa" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.3A9 9 0 1 0 12 3Zm4.7 12.6c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.6-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.1.2-.2.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 2c.1.2.1.3 0 .5l-.4.5c-.1.2-.2.3-.1.5.2.3.8 1.3 1.7 2.1 1.1 1 2 1.3 2.3 1.5.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.5-.1l1.8.9c.2.1.3.1.4.3.1.1.1.6-.1 1.2Z"/></symbol>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></symbol>
<symbol id="menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="tooth" viewBox="0 0 24 24"><path d="M7 3.500c-2.200 0-3.500 1.700-3.500 4 0 4 2 5.200 2 9 0 2 .8 4 2 4 1.400 0 1.600-3.200 2.200-4.200.5-.8 1.300-.8 1.800 0 .6 1 .8 4.200 2.200 4.200 1.200 0 2-2 2-4 0-3.800 2-5 2-9 0-2.300-1.300-4-3.500-4-1.800 0-2.300 1-4.700 1S8.800 3.500 7 3.500Z"/></symbol>
<symbol id="shield" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 4.500 3.400 8 8 9 4.600-1 8-4.500 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="sparkle" viewBox="0 0 24 24"><path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3ZM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8L19 16Z"/></symbol>
<symbol id="star" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 1.500l2.600 7.900 7.900 2.600-7.900 2.600L12 22.500l-2.600-7.900L1.500 12l7.900-2.600L12 1.500Z"/></symbol>
</svg>`;
const enlaces = () => PAGINAS.map(([h,t])=>`<a href="${h}"${h===pagina?' aria-current="page"':""}>${t}</a>`).join("");
document.body.insertAdjacentHTML("afterbegin", SPRITE+`
<div class="curtain" aria-hidden="true"></div><div class="cur" aria-hidden="true"></div>
<a class="skip" href="#main">Saltar al contenido</a>
<div class="aviso">Página de ejemplo: nombre, servicios, precios, dirección y teléfono son ficticios. Fotos vía Unsplash.</div>
<header class="hdr"><div class="cap">
  <a class="logo" href="index.html">${LOGO}Sonrisa Sana</a>
  <nav class="nav" aria-label="Principal">${enlaces()}</nav>
  <div style="display:flex;gap:.5rem;align-items:center">
    <a class="btn mag" href="reservar.html">Reservar cita</a>
    <button class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false">${icon("menu")}</button>
  </div>
</div></header>
<nav class="movil" id="movil" aria-label="Menú móvil"><button class="cerrar" id="cerrar" aria-label="Cerrar menú">${icon("x")}</button>${enlaces()}</nav>`);
document.body.insertAdjacentHTML("beforeend", `
<footer><div class="wrap">
  <div><strong>Sonrisa Sana</strong>Clínica dental de ejemplo. Sitio creado por Rival Studio.</div>
  <div><strong>Visítanos</strong>${DIRECCION}<br><small>(dirección ficticia)</small></div>
  <div><strong>¿Quieres un sitio así?</strong><a href="../../index.html#contacto">Contacta a Rival Studio</a></div>
</div></footer>`);
const menuMovil = on => { $("movil").classList.toggle("on",on); $("burger").setAttribute("aria-expanded",on); document.body.style.overflow = on?"hidden":""; };
$("burger").onclick = () => menuMovil(true);
$("cerrar").onclick = () => menuMovil(false);
$("movil").addEventListener("click",e=>{ if(e.target.closest("a")) menuMovil(false); });
addEventListener("keydown",e=>{ if(e.key==="Escape") menuMovil(false); });

/* ===== Estado, horario y próxima hora libre ===== */
if($("estado")){
  $("estado").className = "estado"+(abierto?"":" off");
  $("estado").innerHTML = `<i></i><span>${abierto?`Abierto ahora, cerramos a las ${hh(hd[1])}`:"Cerrado ahora. Reserva y te confirmamos"}</span>`;
}
if($("tabla")) $("tabla").innerHTML = [1,2,3,4,5,6,0].map(d=>`<tr${d===dia?' class="hoy"':""}><td>${DIAS[d]}</td><td>${HORARIO[d]?hh(HORARIO[d][0])+" a "+hh(HORARIO[d][1]):"Cerrado"}</td></tr>`).join("");
function proximaLibre(){
  for(let i=0;i<14;i++){
    const d = new Date(hoy); d.setDate(hoy.getDate()+i); const hr = HORARIO[d.getDay()]; if(!hr) continue;
    const h0 = i===0 ? Math.max(hr[0], ahora.getHours()+1) : hr[0];
    if(h0<hr[1]) return {cuando: i===0?"Hoy":i===1?"Mañana":DIAS[d.getDay()], hora: hh(h0)};
  }
  return null;
}
if($("libre")){ const p = proximaLibre(); $("libre").innerHTML = p ? `Próxima hora libre<b>${p.cuando}, ${p.hora}</b>` : `Próxima hora libre<b>Escríbenos</b>`; }

/* ===== Servicios como "piedras" (home y página de servicios) ===== */
const piedra = (s,i) => `<a class="piedra c${i%4}" href="reservar.html?s=${encodeURIComponent(s.n)}"><span class="ic">${icon(s.ic)}</span><h3>${s.n}</h3><p>${s.d}</p><div class="pie"><span class="pr">Desde $${s.p}<small>${s.t}</small></span><span class="go">${icon("arrow")}</span></div></a>`;
const tile = (img,alt,clase="") => `<div class="tile-foto ${clase}"><img src="img/${img}.webp" alt="${alt}" loading="lazy" width="1100" height="735"></div>`;
if($("idx")){
  const ps = TODOS.map(piedra);
  $("idx").innerHTML = `<div class="piedras">${ps[0]}${tile("consultorio","Consultorio dental luminoso","grande")}${ps[1]}${ps[2]}${ps[3]}${ps[4]}${ps[5]}</div>`;
}
if($("idx-grupos")) $("idx-grupos").innerHTML = GRUPOS.map(([g,ic,its],gi)=>`<h2 class="grupo-t" id="g-${g}">${g}</h2><div class="piedras">${its.map(([n,d,p,t],i)=>piedra({n,d,p,t,ic},i+gi*2)).join("")}</div>`).join("");
if($("chips")) $("chips").innerHTML = GRUPOS.map(g=>`<a class="cf" href="#g-${g[0]}">${g[0]}</a>`).join("");

/* ===== Reserva ===== */
if($("reserva")){
  const sel = {};
  $("servicio").innerHTML = TODOS.map(s=>`<option>${s.n}</option>`).join("");
  const pre = new URLSearchParams(location.search).get("s");
  if(pre && TODOS.some(s=>s.n===pre)) $("servicio").value = pre;
  const dias = []; for(let i=0; dias.length<7 && i<21; i++){
    const d = new Date(hoy); d.setDate(hoy.getDate()+i);
    const hr = HORARIO[d.getDay()]; if(!hr) continue;
    if(i===0 && ahora.getHours()+1 >= hr[1]) continue;
    dias.push(d);
  }
  $("dias").innerHTML = dias.map((d,i)=>{
    const et = d.getTime()===hoy.getTime() ? "Hoy" : d.getTime()===hoy.getTime()+864e5 ? "Mañana" : DIAS[d.getDay()].slice(0,3);
    return `<button type="button" class="chip dia" data-dia="${i}" aria-pressed="false"><small>${et}</small><b>${d.getDate()}</b><small>${MESES[d.getMonth()]}</small></button>`}).join("");
  $("horas").innerHTML = `<p class="vacio">Elige un día para ver las horas.</p>`;
  const pintarHoras = () => {
    const d = dias[sel.dia], hr = HORARIO[d.getDay()], esHoy = d.getTime()===hoy.getTime();
    const libres = []; for(let x=hr[0]; x<hr[1]; x++) if(!esHoy || x>ahora.getHours()) libres.push(x);
    $("horas").innerHTML = libres.length
      ? libres.map(x=>`<button type="button" class="chip" data-hora="${hh(x)}" aria-pressed="${sel.hora===hh(x)}">${hh(x)}</button>`).join("")
      : `<p class="vacio">Ya no hay horas hoy. Elige otro día.</p>`;
    window.fxPop && window.fxPop("#horas .chip");
  };
  const actualizar = () => {
    const nombre = $("nombre").value.trim(), ok = sel.dia!==undefined && sel.hora && nombre.length>1, b = $("enviar");
    $("prog").style.setProperty("--p", (1 + (sel.dia!==undefined?1:0) + (sel.hora?1:0) + (nombre.length>1?1:0))/4);
    const estaba = b.getAttribute("aria-disabled")==="false";
    b.setAttribute("aria-disabled", !ok);
    if(ok){
      const fecha = dias[sel.dia].toLocaleDateString("es-SV",{weekday:"long",day:"numeric",month:"long"});
      b.href = wa(`Hola ${NEGOCIO}, soy ${nombre}. Quisiera una cita para ${$("servicio").value} el ${fecha} a las ${sel.hora}. ¿Está disponible?`);
      $("msg").textContent = "Se abrirá WhatsApp con tu solicitud ya escrita.";
      if(!estaba && window.fxListo) window.fxListo(b);
    } else {
      b.removeAttribute("href");
      $("msg").textContent = sel.dia===undefined ? "Elige un día." : !sel.hora ? "Elige una hora." : "Escribe tu nombre para continuar.";
    }
  };
  $("reserva").addEventListener("click",e=>{
    const b = e.target.closest("button.chip"); if(!b) return;
    if(b.dataset.dia!==undefined){
      sel.dia = +b.dataset.dia; sel.hora = null;
      document.querySelectorAll("#dias .chip").forEach(c=>c.setAttribute("aria-pressed",c===b));
      pintarHoras();
    } else if(b.dataset.hora){
      sel.hora = b.dataset.hora;
      document.querySelectorAll("#horas .chip").forEach(c=>c.setAttribute("aria-pressed",c===b));
    }
    window.fxPulso && window.fxPulso(b);
    actualizar();
  });
  $("enviar").addEventListener("click",e=>{ if($("enviar").getAttribute("aria-disabled")==="true") e.preventDefault(); });
  $("servicio").onchange = $("nombre").oninput = actualizar;
  $("reserva").onsubmit = e => e.preventDefault();
  actualizar();
}

/* ===== Contacto ===== */
if($("mapa")) $("mapa").src = `https://maps.google.com/maps?q=${encodeURIComponent(MAPA_Q)}&output=embed`;
if($("wa-contacto")) $("wa-contacto").href = wa(`Hola ${NEGOCIO}, quisiera más información.`);


function mostrarSimulacion(mensaje) {
  alert("Vista previa de WhatsApp (demo sin envío)\n\n" + mensaje);
}

document.addEventListener("click", evento => {
  const enlace = evento.target.closest('a[href^="#demo-whatsapp="]');
  if (!enlace) return;
  evento.preventDefault();
  mostrarSimulacion(decodeURIComponent(enlace.hash.slice("#demo-whatsapp=".length)));
});