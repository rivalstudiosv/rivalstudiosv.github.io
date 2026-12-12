/* Animaciones con anime.js v5. Si no hay anime o el usuario pide menos movimiento, la página funciona igual. */
(() => {
  const A = window.anime; if(!A) return;
  if(!document.documentElement.classList.contains("fx")) return;   // "reducir movimiento": sin animaciones
  const {animate, stagger, splitText, createAnimatable, createDraggable, onScroll, svg, utils} = A;
  window.__fxok = true;
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const $1 = (s,c=document) => c.querySelector(s);
  const fino = matchMedia("(pointer:fine)").matches;
  const seguro = fn => { try{ fn(); }catch(e){ console.warn("fx:",e); } };

  /* --- Cortina de color entre páginas --- */
  const cortina = $1(".curtain"), barras = $$(".curtain i");
  seguro(() => {
    barras.forEach(b => b.style.transformOrigin = "top");
    animate(barras,{scaleY:[1,0],duration:650,delay:stagger(60),ease:"inOutExpo",onComplete:()=>{cortina.style.display="none";}});
    addEventListener("pageshow",e=>{ if(e.persisted) cortina.style.display="none"; });
    document.addEventListener("click",e=>{
      const a = e.target.closest("a[href]"); if(!a || e.defaultPrevented) return;
      const u = new URL(a.href, location.href);
      if(u.origin!==location.origin && u.protocol!=="file:") return;
      if(a.target==="_blank" || u.pathname===location.pathname || e.metaKey || e.ctrlKey || e.shiftKey || !/\.html?$|\/$/.test(u.pathname)) return;
      e.preventDefault();
      cortina.style.display = "grid"; barras.forEach(b => b.style.transformOrigin = "bottom");
      animate(barras,{scaleY:[0,1],duration:480,delay:stagger(45),ease:"inOutExpo",onComplete:()=>{location.href=a.href;}});
    });
  });

  /* --- Entrada de elementos al hacer scroll --- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if(!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target;
    animate(el,{opacity:[0,1],y:[60,0],rotate:[+(el.dataset.r||0),0],duration:900,delay:(+el.dataset.d||0)*1000,ease:"outExpo",
      onComplete:()=>{ el.removeAttribute("data-rv"); el.style.transform=""; el.style.opacity=""; }});
  }),{threshold:.15});
  $$("[data-rv]").forEach(el => io.observe(el));

  /* --- Titulares: letra por letra --- */
  const titulos = () => seguro(() => {
    const io2 = new IntersectionObserver(es => es.forEach(en => {
      if(!en.isIntersecting) return; io2.unobserve(en.target);
      const el = en.target, arriba = el.getBoundingClientRect().top < innerHeight*.9 && scrollY < 50;
      const sp = splitText(el,{words:{wrap:"clip"}, chars:true});
      utils.set(sp.chars,{y:"118%"});
      el.style.visibility = "visible";
      animate(sp.chars,{y:["118%","0%"],rotate:[12,0],duration:900,delay:stagger(22,{start:arriba?520:0}),ease:"outExpo"});
    }),{threshold:.2});
    $$("[data-split]").forEach(el => io2.observe(el));
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(titulos);

  /* --- Cintas que corren --- */
  seguro(() => $$(".cinta .pista").forEach((p,i) => {
    p.innerHTML = p.innerHTML + p.innerHTML;
    animate(p,{x:i%2?["-50%","0%"]:["0%","-50%"],duration:26000,ease:"linear",loop:true});
  }));

  /* --- Portada: sticker que se inclina con el cursor, sello que oscila --- */
  seguro(() => {
    const esc = $1(".escena"), t = $1(".tilt"); if(!esc||!t) return;
    const b = $1(".burst-wrap"); b && animate(b,{rotate:[-7,7],duration:2400,ease:"inOutSine",alternate:true,loop:true});
    animate(t,{y:[0,-12],duration:3200,ease:"inOutSine",alternate:true,loop:true});
    if(!fino) return;
    esc.addEventListener("pointermove",e => {
      const r = esc.getBoundingClientRect(), px = (e.clientX-r.left)/r.width-.5, py = (e.clientY-r.top)/r.height-.5;
      animate(t,{rotateY:px*16,rotateX:-py*16,duration:500,ease:"out(3)"});
    });
    esc.addEventListener("pointerleave",() => animate(t,{rotateX:0,rotateY:0,duration:1000,ease:"outElastic(1,.5)"}));
  });

  /* --- Botones magnéticos y cursor propio (solo con ratón) --- */
  if(fino) seguro(() => {
    $$(".mag").forEach(el => {
      el.addEventListener("pointermove",e => {
        const r = el.getBoundingClientRect();
        animate(el,{x:(e.clientX-r.left-r.width/2)*.35,y:(e.clientY-r.top-r.height/2)*.35,duration:300,ease:"out(3)"});
      });
      el.addEventListener("pointerleave",() => animate(el,{x:0,y:0,duration:900,ease:"outElastic(1,.45)"}));
    });
    const cur = $1(".cur"), ca = createAnimatable(cur,{x:260,y:260,scale:300,ease:"out(3)"}); utils.set(cur,{x:-100,y:-100});
    addEventListener("pointermove",e => { ca.x(e.clientX-11); ca.y(e.clientY-11); });
    document.addEventListener("pointerover",e => ca.scale(e.target.closest("a,button,.tk,.fila,.stk") ? 2.6 : 1));
  });

  /* --- Rail de tickets: entrada, arrastre con ratón y flechas --- */
  seguro(() => {
    const rail = $1("#rail"); if(!rail) return;
    new IntersectionObserver((es,ob) => { if(es[0].isIntersecting){ ob.disconnect();
      animate("#rail .tk",{x:[120,0],opacity:[0,1],rotate:[5,0],delay:stagger(80),duration:900,ease:"outExpo"}); } },{threshold:.25}).observe(rail);
    let down=false, x0=0, s0=0, moved=false;
    rail.addEventListener("pointerdown",e => { if(e.pointerType!=="mouse"||e.target.closest("button")) return; down=true; moved=false; x0=e.clientX; s0=rail.scrollLeft; });
    addEventListener("pointermove",e => { if(!down) return; const d=e.clientX-x0; if(Math.abs(d)>4){ moved=true; rail.classList.add("arrastrando"); } rail.scrollLeft = s0-d; });
    addEventListener("pointerup",() => { down=false; rail.classList.remove("arrastrando"); });
    $$("[data-rail]").forEach(b => b.addEventListener("click",() => rail.scrollBy({left:+b.dataset.rail*(rail.clientWidth*.7),behavior:"smooth"})));
  });

  /* --- Ruta de pasos que se dibuja al bajar --- */
  seguro(() => {
    const ruta = $1(".ruta"), sv = $1(".ruta svg.camino"), ns = $$(".ruta .paso .n");
    if(!ruta || !sv || ns.length<3 || getComputedStyle(sv).display==="none") return;
    const R = ruta.getBoundingClientRect(), pts = ns.map(n => { const r=n.getBoundingClientRect(); return [r.left-R.left+r.width/2, r.top-R.top+r.height/2]; });
    sv.setAttribute("viewBox",`0 0 ${R.width} ${R.height}`);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for(let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i], m=(x1-x0)/2; d += ` C ${x0+m} ${y0-130}, ${x1-m} ${y1-130}, ${x1} ${y1}`; }
    sv.innerHTML = `<path d="${d}" fill="none" stroke="#FFC72C" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 16" pathLength="1"/>`;
    const trazo = svg.createDrawable(sv.querySelector("path"));
    animate(trazo,{draw:["0 0","0 1"],ease:"linear",autoplay:onScroll({target:ruta,enter:"bottom bottom",leave:"top 35%",sync:true})});
  });

  /* --- Fotos arrastrables (Nosotros / portada) --- */
  seguro(() => { if($1(".collage .stk")) createDraggable(".collage .stk",{container:".collage",releaseEase:"outElastic(1,.6)"}); });

  /* --- Menú: la foto del platillo sigue al cursor --- */
  if(fino) seguro(() => {
    const f = $1("#flota"); if(!f) return;
    const img = f.querySelector("img"); utils.set(f,{rotate:-4});
    const ca = createAnimatable(f,{x:350,y:350,ease:"out(3)"});
    document.addEventListener("pointermove",e => { ca.x(e.clientX+24); ca.y(e.clientY+24); });
    document.addEventListener("pointerover",e => {
      const fila = e.target.closest(".fila[data-foto]");
      if(fila){ img.src = `img/${fila.dataset.foto}.webp`; animate(f,{opacity:1,scale:[.7,1],duration:350,ease:"outBack"}); }
      else if(!e.target.closest("#flota")) animate(f,{opacity:0,scale:.8,duration:200,ease:"outQuad"});
    });
  });
})();
