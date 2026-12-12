/* ===== Configuración: lo único que cambia ===== */
const WA = "TU_NUMERO_WHATSAPP";            // ej. 50370000000 (sin + ni espacios)
const IG = "TU_USUARIO_INSTAGRAM";
const FB = "TU_PAGINA_FACEBOOK";
const CORREO = "rivalstudiosv@gmail.com";
const MSG = "Hola Rival Studio, vi su portafolio y me gustaría conversar sobre un proyecto.";
/* Variante del logo: "horizontal-grueso", "horizontal", "apilado", "delgado" o "cubo"
   (archivos en img/logos/ con sufijo -oscuro y -claro) */
const LOGO = "horizontal-grueso";

const $ = id => document.getElementById(id);
const $$ = (s,c=document) => [...c.querySelectorAll(s)];
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const icono = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;

/* ---------- Logo y enlaces de contacto ---------- */
$("logo-d").src = `img/logos/${LOGO}-oscuro.png`;
$("logo-l").src = `img/logos/${LOGO}-claro.png`;
if(LOGO==="apilado"||LOGO==="cubo") $$(".logo-img").forEach(i => i.style.height = LOGO==="cubo" ? "40px" : "44px");
const tieneWhatsApp = /^503\d{8}$/.test(WA);
const tieneCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CORREO);
const correo = t => `mailto:${CORREO}?subject=${encodeURIComponent("Consulta para Rival Studio")}&body=${encodeURIComponent(t)}`;
const rutaContacto = t => tieneWhatsApp ? wa(t) : tieneCorreo ? correo(t) : "#contacto";
const conectar = (selector, url) => $$(selector).forEach(a => {
  if (!url) {
    a.style.display = "none";
    return;
  }
  a.href = url;
  if (url.startsWith("https://")) {
    a.target = "_blank";
    a.rel = "noopener";
  }
});

$$("[data-wa]").forEach(a => {
  if (a.hasAttribute("data-canal") && !tieneWhatsApp) {
    a.style.display = "none";
    return;
  }
  a.href = rutaContacto(a.dataset.msg || MSG);
  if (tieneWhatsApp) {
    a.target = "_blank";
    a.rel = "noopener";
  }
});
conectar("[data-correo]", tieneCorreo ? correo(MSG) : "");
conectar("[data-ig]", IG && !IG.startsWith("TU_") ? `https://instagram.com/${IG}` : "");
conectar("[data-fb]", FB && !FB.startsWith("TU_") ? `https://facebook.com/${FB}` : "");
$("canales-contacto").hidden = !(tieneWhatsApp || tieneCorreo);
$("contacto-pendiente").hidden = tieneWhatsApp || tieneCorreo;
$("anio").textContent = new Date().getFullYear();

/* ---------- Tema claro / oscuro ---------- */
const root = document.documentElement;
const pintarTema = () => { const c = root.dataset.theme==="light"; $("tema").setAttribute("aria-label", c ? "Cambiar a modo oscuro" : "Cambiar a modo claro"); document.querySelector('meta[name="theme-color"]').content = c ? "#f7f7f8" : "#08080a"; };
const cambiarTema = () => { root.dataset.theme = root.dataset.theme==="light" ? "dark" : "light"; try{localStorage.setItem("rival-theme",root.dataset.theme);}catch{} pintarTema(); };
$("tema").onclick = cambiarTema; pintarTema();

/* ---------- Navegación ---------- */
const nav = $("nav");
const alScroll = () => nav.classList.toggle("sc", scrollY>16);
addEventListener("scroll",alScroll,{passive:true}); alScroll();
const barra = document.querySelector(".prog i");
const progreso = () => { const h = document.documentElement.scrollHeight-innerHeight; barra.style.transform = `scaleX(${h>0?Math.min(1,scrollY/h):0})`; };
addEventListener("scroll",progreso,{passive:true}); progreso();
const secs = ["inicio","servicios","arquitectura","proyectos","proceso","stack","nosotros","contacto"];
const enlaces = $$(".link, .mnav a");
const so = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting) enlaces.forEach(a => a.classList.toggle("on", a.getAttribute("href")==="#"+en.target.id)); }),{rootMargin:"-45% 0px -50% 0px"});
secs.forEach(i => so.observe($(i)));
$("burger").onclick = () => { const on = $("mnav").classList.toggle("open"); $("burger").setAttribute("aria-expanded",on); $("burger").setAttribute("aria-label",on?"Cerrar menú":"Abrir menú"); };
$("mnav").addEventListener("click",e => { if(e.target.closest("a")){ $("mnav").classList.remove("open"); $("burger").setAttribute("aria-expanded","false"); } });

/* ---------- Resplandor que sigue al cursor ---------- */
if(matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches){
  const g = document.querySelector(".glow"); let x = innerWidth*.7, y = innerHeight*.2, tx = x, ty = y;
  addEventListener("pointermove",e => { tx = e.clientX; ty = e.clientY; });
  (function paso(){ x += (tx-x)*.09; y += (ty-y)*.09; g.style.setProperty("--mx",x+"px"); g.style.setProperty("--my",y+"px"); requestAnimationFrame(paso); })();
}

/* ---------- Arquitectura: capa ↔ diagrama ---------- */
$$("[data-capa]").forEach(el => {
  const capa = el.dataset.capa;
  const marcar = on => $$(`[data-capa="${capa}"]`).forEach(o => o.classList.toggle("hot",on));
  el.addEventListener("pointerenter",() => marcar(true)); el.addEventListener("pointerleave",() => marcar(false));
  if(el.classList.contains("layer")){ el.tabIndex = 0; el.addEventListener("focus",() => marcar(true)); el.addEventListener("blur",() => marcar(false)); }
});

/* ---------- Proyectos (pestañas) ---------- */
const PROYECTOS = [
  {id:"comedor",tab:"comedor.demo",color:"var(--ac)",estado:"Demo",anio:"2026",titulo:"Comedor Doña Chepita",sub:"Página web para un comedor",
   resolvimos:"Mostrar el menú, el horario y la ubicación, y recibir pedidos completos directo por WhatsApp.",
   desc:"Sitio de cuatro páginas con datos de ejemplo: plato del día que cambia según el día de la semana, menú donde el cliente arma su pedido, horario con estado \"abierto ahora\" y mapa.",
   feats:["Plato del día automático","Pedido armable por WhatsApp","Menú por categorías","Horario con estado en vivo","Mapa y ubicación","Responsive y con animaciones"],
   capas:[["interfaz",["HTML","CSS","JavaScript","anime.js"]],["lógica",["Plato del día","Pedido armable","Horario en vivo"]],["integración",["WhatsApp"]]],
   acciones:[{t:"Ver demo",h:"demos/comedor/index.html",p:1,i:"ext"}]},
  {id:"clinica",tab:"clinica.demo",color:"var(--ac)",estado:"Demo",anio:"2026",titulo:"Clínica Dental Sonrisa Sana",sub:"Página web para una clínica",
   resolvimos:"Que los pacientes vean los servicios con precios y pidan su cita por WhatsApp sin llamar.",
   desc:"Sitio de cuatro páginas con datos de ejemplo: servicios y precios, reserva de citas que solo ofrece los días y horas en que la clínica abre, preguntas frecuentes, horario y ubicación.",
   feats:["Reserva de citas por WhatsApp","Próxima hora libre en vivo","Servicios con precios","Preguntas frecuentes","Horario y mapa","Responsive y con animaciones"],
   capas:[["interfaz",["HTML","CSS","JavaScript","anime.js"]],["lógica",["Días y horas disponibles","Próxima hora libre"]],["integración",["WhatsApp"]]],
   acciones:[{t:"Ver demo",h:"demos/clinica/index.html",p:1,i:"ext"}]},
  {id:"h2c",tab:"h2c.sistema",color:"var(--ok)",estado:"Entregado",anio:"2025",equipo:"Trabajo en equipo",titulo:"H2C",sub:"Sistema web de tickets de soporte técnico",
   resolvimos:"Centralizar la atención de incidencias entre usuarios, técnicos y administradores, con roles y una API segura con JWT.",
   mia:["Frontend de tickets: dashboards de cliente y de técnico, historial, detalle y auditoría","Creación y edición de tickets, diseño responsive y conexión con la API","Ajustes en la API (Spring Boot): tickets y seguridad"],
   capas:[["interfaz",["HTML","CSS","JavaScript"]],["api",["Java","Spring Boot","Spring Security","JWT"]],["datos",["MySQL"]],["despliegue",["Vercel"]]],
   acciones:[{t:"Sitio publicado",h:"https://ptc-2025-app-web.vercel.app",p:1,i:"ext"},{t:"API",h:"https://github.com/jorPerez11/PTC2025-API",i:"gh"},{t:"Frontend",h:"https://github.com/fvp1233/PTC-M-vil2025",i:"gh"}]},
  {id:"camvi",tab:"audiovisual.sistema",color:"var(--ok)",estado:"Entregado",anio:"2026",equipo:"Cliente real · equipo de 6",titulo:"Gestión para una productora audiovisual",sub:"Plataforma web y móvil para una productora audiovisual",
   resolvimos:"Organizar eventos, cotizaciones, pagos, inventario y la comunicación en tiempo real con clientes y colaboradores.",
   mia:["Backend (Node.js, Express, MongoDB): inventario, gastos, compras, alquiler de equipo, vehículos, combustible, proveedores, marcas, paquetes y servicios","App móvil (Expo / React Native): módulo de Pedidos con listado, detalle, pago, galería, entrega, chat y PDF","Diseño de interfaces y navegación de la app"],
   capas:[["interfaz",["React Native","Expo"]],["api",["Node.js","Express","JWT","Socket.IO"]],["datos",["MongoDB"]],["servicios",["Cloudinary","Wompi"]]],
   acciones:[{t:"Repositorio privado",off:1,i:"gh"}]}
];
const panel = p => `
  <div class="l">
    <div class="meta"><span class="chip"><span class="d" style="--c:${p.color}"></span>${p.estado}</span>${p.equipo?`<span class="chip">${p.equipo}</span>`:""}<span class="chip">${p.anio}</span></div>
    <h3>${p.titulo}</h3><p class="tl">${p.sub}</p>
    <div class="bx"><p class="lb mono">// lo que resolvimos</p><p>${p.resolvimos}</p></div>
    ${p.mia ? `<div class="bx"><p class="lb mono">// mi parte</p><ul>${p.mia.map(m=>`<li>${icono("check")}<span>${m}</span></li>`).join("")}</ul></div>` : `<div class="bx"><p class="lb mono">// qué incluye</p><p>${p.desc}</p></div>`}
    <div class="pa">${p.acciones.map(a => a.off ? `<span class="btn ghost off" aria-disabled="true">${icono(a.i)}${a.t}</span>` : `<a class="btn ${a.p?"pri":"ghost"}" href="${a.h}" target="_blank" rel="noopener">${icono(a.i)}${a.t}</a>`).join("")}</div>
  </div>
  <div class="r">
    <div class="map"><h4>// mapa de tecnologías</h4>${p.capas.map(([c,t]) => `<div class="row"><small>${c}</small><div>${t.map(x=>`<span class="chip">${x}</span>`).join("")}</div></div>`).join("")}</div>
    ${p.feats ? `<div><h4 class="mono" style="font:400 12px var(--f-mono);color:var(--t3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:12px">// funciones</h4><ul class="feat">${p.feats.map(f=>`<li>${icono("check")}<span>${f}</span></li>`).join("")}</ul></div>` : ""}
  </div>`;
let actual = 0;
$("tabs").innerHTML = PROYECTOS.map((p,i) => `<button class="tab" role="tab" id="tab-${p.id}" aria-selected="${i===0}" aria-controls="pane" tabindex="${i===0?0:-1}" data-i="${i}"><span class="d" style="--c:${p.color}"></span>${p.tab}</button>`).join("");
function irTab(i,foco){
  actual = i;
  $$(".tab").forEach((b,k) => { b.setAttribute("aria-selected",k===i); b.tabIndex = k===i?0:-1; if(foco && k===i) b.focus(); });
  $("pane").setAttribute("aria-labelledby","tab-"+PROYECTOS[i].id);
  $("pane").innerHTML = panel(PROYECTOS[i]);
  window.fxPane && window.fxPane($("pane"));
}
$("tabs").addEventListener("click",e => { const b = e.target.closest(".tab"); if(b) irTab(+b.dataset.i); });
$("tabs").addEventListener("keydown",e => {
  const n = PROYECTOS.length;
  if(e.key==="ArrowRight") { e.preventDefault(); irTab((actual+1)%n,true); }
  if(e.key==="ArrowLeft") { e.preventDefault(); irTab((actual-1+n)%n,true); }
});
irTab(0);

/* ---------- Formulario: línea de comando que se actualiza ---------- */
const CORTO = {"una página web para mi negocio":"página web","un menú digital con código QR":"menú QR","soporte técnico (formateo, Windows o programas)":"soporte","software a medida":"software a medida","otra cosa":"otro"};
const cmd = () => { const n = document.querySelector('[name="nombre"]').value.trim(); $("cmd-s").textContent = `--servicio="${CORTO[$("sel-s").value]}"${n?` --nombre="${n}"`:""}`; };
$("sel-s").onchange = cmd; document.querySelector('[name="nombre"]').addEventListener("input",cmd);
$("form").onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const destino = rutaContacto(`Hola Rival Studio, soy ${f.nombre}. Tengo ${f.negocio||"un negocio"} y necesito: ${f.servicio}.${f.mensaje?" "+f.mensaje:""}`);
  if (tieneWhatsApp) window.open(destino, "_blank", "noopener");
  else if (tieneCorreo) location.href = destino;
};

/* ---------- Paleta de comandos (Ctrl+K o "/") ---------- */
const ACCIONES = [
  ...[["servicios","Servicios y precios"],["arquitectura","Cómo construimos"],["proyectos","Proyectos"],["proceso","Proceso"],["stack","Tecnologías"],["contacto","Contacto"]].map(([id,t]) => ({t:"Ir a: "+t,k:"#"+id,f:() => $(id).scrollIntoView({behavior:"smooth"})})),
  {t:"Abrir demo: Comedor Doña Chepita",k:"demo",f:() => window.open("demos/comedor/index.html","_blank","noopener")},
  {t:"Abrir demo: Clínica Sonrisa Sana",k:"demo",f:() => window.open("demos/clinica/index.html","_blank","noopener")},

  {t:"Cambiar tema claro / oscuro",k:"tema",f:cambiarTema}
];
let paleta = [], sel = 0, previo = null;
const pintarPal = () => {
  const q = $("pal-q").value.trim().toLowerCase();
  paleta = ACCIONES.filter(a => a.t.toLowerCase().includes(q) || a.k.includes(q)); sel = 0;
  $("pal-l").innerHTML = paleta.length ? paleta.map((a,i) => `<li role="option"><button type="button" data-i="${i}" aria-selected="${i===0}">${a.t}<small>${a.k}</small></button></li>`).join("") : `<li style="padding:14px;color:var(--t3);font-size:14px">Sin resultados</li>`;
  window.fxPaleta && window.fxPaleta($("pal-l"));
};
const marcarPal = i => { sel = (i+paleta.length)%paleta.length; $$("#pal-l button").forEach((b,k) => b.setAttribute("aria-selected",k===sel)); $$("#pal-l button")[sel]?.scrollIntoView({block:"nearest"}); };
const abrirPal = () => { previo = document.activeElement; $("pal").classList.add("on"); $("pal-q").value = ""; pintarPal(); $("pal-q").focus(); window.fxAbrirPal && window.fxAbrirPal($("pal").firstElementChild); };
const cerrarPal = () => { $("pal").classList.remove("on"); previo && previo.focus && previo.focus(); };
const ejecutar = i => { const a = paleta[i]; if(!a) return; cerrarPal(); setTimeout(a.f,60); };
$("abrir-pal").onclick = abrirPal;
$("pal").addEventListener("click",e => { if(e.target===$("pal")) cerrarPal(); const b = e.target.closest("button[data-i]"); if(b) ejecutar(+b.dataset.i); });
$("pal-q").addEventListener("input",pintarPal);
$("pal-q").addEventListener("keydown",e => {
  if(e.key==="ArrowDown"){ e.preventDefault(); marcarPal(sel+1); }
  else if(e.key==="ArrowUp"){ e.preventDefault(); marcarPal(sel-1); }
  else if(e.key==="Enter"){ e.preventDefault(); ejecutar(sel); }
});
addEventListener("keydown",e => {
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="k"){ e.preventDefault(); $("pal").classList.contains("on") ? cerrarPal() : abrirPal(); }
  else if(e.key==="Escape" && $("pal").classList.contains("on")) cerrarPal();
  else if(e.key==="/" && !/input|textarea|select/i.test(document.activeElement.tagName) && !$("pal").classList.contains("on")){ e.preventDefault(); abrirPal(); }
});

/* ---------- Automatización de ejemplo ---------- */
const procesosPortada = {
  citas: {
    pasos: [
      ["Solicitud recibida", "El cliente elige un horario."],
      ["Agenda actualizada", "El horario queda reservado."],
      ["Cita confirmada", "El cliente recibe los detalles."]
    ],
    resultado: "agenda y cliente quedan al día."
  },
  pedidos: {
    pasos: [
      ["Pedido recibido", "El cliente envía su selección."],
      ["Pedido registrado", "El equipo ve qué debe preparar."],
      ["Pedido listo", "El cliente recibe el aviso de retiro."]
    ],
    resultado: "el mismo pedido se sigue desde la solicitud hasta la entrega."
  },
  soporte: {
    pasos: [
      ["Incidencia recibida", "El cliente describe lo que necesita."],
      ["Responsable asignado", "El equipo recibe el caso y su prioridad."],
      ["Caso resuelto", "La respuesta queda en el historial."]
    ],
    resultado: "cada caso tiene un responsable y un estado visible."
  }
};

const opcionesFlujo = $$("[data-flujo]");
const pasosFlujo = $$("#flujo-pasos li");
opcionesFlujo.forEach(opcion => {
  opcion.addEventListener("click", () => {
    const proceso = procesosPortada[opcion.dataset.flujo];
    opcionesFlujo.forEach(boton => boton.setAttribute("aria-pressed", boton === opcion));
    pasosFlujo.forEach((paso, indice) => {
      const [titulo, detalle] = proceso.pasos[indice];
      paso.querySelector("b").textContent = titulo;
      paso.querySelector("small").textContent = detalle;
    });
    $("flujo-estado").textContent = "Resultado: " + proceso.resultado;
    window.fxFlujo?.();
  });
});
