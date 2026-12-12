/* Animaciones con anime.js v5. Si no hay anime o el usuario pide menos movimiento, la página funciona igual. */
(() => {
  const A = window.anime; if(!A) return;
  if(!document.documentElement.classList.contains("fx")) return;   // "reducir movimiento": sin animaciones
  const {animate, stagger, splitText, createAnimatable, onScroll, svg, utils} = A;
  window.__fxok = true;
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const $1 = (s,c=document) => c.querySelector(s);
  const fino = matchMedia("(pointer:fine)").matches;
  const seguro = fn => { try{ fn(); }catch(e){ console.warn("fx:",e); } };

  /* --- Círculo de color que se abre y se cierra entre páginas --- */
  const telon = $1(".curtain");
  seguro(() => {
    animate(telon,{clipPath:["circle(150% at 50% 50%)","circle(0% at 50% 50%)"],duration:1000,delay:200,ease:"inOutExpo",onComplete:()=>{telon.style.display="none";}});
    addEventListener("pageshow",e=>{ if(e.persisted) telon.style.display="none"; });
    document.addEventListener("click",e=>{
      const a = e.target.closest("a[href]"); if(!a || e.defaultPrevented) return;
      const u = new URL(a.href, location.href);
      if(u.origin!==location.origin && u.protocol!=="file:") return;
      if(a.target==="_blank" || u.pathname===location.pathname || e.metaKey || e.ctrlKey || e.shiftKey || !/\.html?$|\/$/.test(u.pathname)) return;
      e.preventDefault();
      const x = e.clientX||innerWidth/2, y = e.clientY||innerHeight/2;
      telon.style.display = "block";
      animate(telon,{clipPath:[`circle(0% at ${x}px ${y}px)`,`circle(150% at ${x}px ${y}px)`],duration:750,ease:"inOutExpo",onComplete:()=>{location.href=a.href;}});
    });
  });

  /* --- Entrada de elementos al hacer scroll (con rebote) --- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if(!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target;
    animate(el,{opacity:[0,1],y:[60,0],scale:[.92,1],duration:1000,delay:(+el.dataset.d||0)*1000,ease:"outBack",
      onComplete:()=>{ el.removeAttribute("data-rv"); el.style.transform=""; el.style.opacity=""; }});
  }),{threshold:.15});
  $$("[data-rv]").forEach(el => io.observe(el));

  /* --- Titulares: letras que rebotan al entrar --- */
  const titulos = () => seguro(() => {
    const io2 = new IntersectionObserver(es => es.forEach(en => {
      if(!en.isIntersecting) return; io2.unobserve(en.target);
      const el = en.target, arriba = el.getBoundingClientRect().top < innerHeight*.9 && scrollY < 50;
      const sp = splitText(el,{words:{wrap:"clip"}, chars:true});
      utils.set(sp.chars,{y:"120%"});
      el.style.visibility = "visible";
      animate(sp.chars,{y:["120%","0%"],rotate:[8,0],duration:1100,delay:stagger(30,{start:arriba?800:0}),ease:"outBack"});
    }),{threshold:.2});
    $$("[data-split]").forEach(el => io2.observe(el));
  });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(titulos);

  /* --- Portada: elementos que flotan y parallax suave --- */
  seguro(() => {
    $$(".burb").forEach((b,i) => animate(b,{y:[0,-12],duration:2600+i*500,ease:"inOutSine",alternate:true,loop:true,delay:i*300}));
    $$(".chispa").forEach((c,i) => animate(c,{rotate:[0,180],scale:[1,1.25],duration:3000+i*700,ease:"inOutSine",alternate:true,loop:true}));
    const m = $1(".moneda"); m && animate(m,{y:[0,10],rotate:[-4,4],duration:4200,ease:"inOutSine",alternate:true,loop:true});
    const pars = $$(".blob img").map(img => ({img, caja:img.parentElement}));
    const tick = () => pars.forEach(({img,caja}) => {
      const r = caja.getBoundingClientRect(); if(r.bottom<0 || r.top>innerHeight) return;
      const p = (r.top + r.height/2 - innerHeight/2)/innerHeight;
      img.style.translate = `0 ${(-p*8).toFixed(2)}%`;
    });
    addEventListener("scroll",() => requestAnimationFrame(tick),{passive:true}); tick();
  });

  /* --- Cinta de píldoras --- */
  seguro(() => $$(".pildoras .pista").forEach(p => {
    p.innerHTML = p.innerHTML + p.innerHTML;
    animate(p,{x:["0%","-50%"],duration:34000,ease:"linear",loop:true});
  }));

  /* --- Piedras: entran rebotando y se mecen al pasar --- */
  seguro(() => {
    const cajas = $$(".piedras"); if(!cajas.length) return;
    cajas.forEach(box => {
      const hijos = [...box.children]; hijos.forEach(h => h.style.opacity = 0);
      new IntersectionObserver((es,ob) => { if(es[0].isIntersecting){ ob.disconnect();
        animate(hijos,{opacity:[0,1],y:[80,0],scale:[.85,1],rotate:[(i)=>i%2?-4:4,0],delay:stagger(90),duration:1100,ease:"outBack",
          onComplete:()=>hijos.forEach(h=>{h.style.opacity="";h.style.transform="";})}); } },{threshold:.12}).observe(box);
    });
    if(fino) $$(".piedra").forEach((p,i) => {
      p.addEventListener("pointerenter",() => animate(p,{y:-10,rotate:i%2?1.6:-1.6,duration:700,ease:"outElastic(1,.45)"}));
      p.addEventListener("pointerleave",() => animate(p,{y:0,rotate:0,duration:700,ease:"outElastic(1,.5)"}));
    });
  });

  /* --- Camino de pasos que se dibuja al bajar --- */
  seguro(() => {
    const cam = $1(".camino"), sv = $1(".camino svg.ruta"), ns = $$(".camino .paso .n");
    if(!cam || !sv || ns.length<3 || getComputedStyle(sv).display==="none") return;
    const R = cam.getBoundingClientRect(), pts = ns.map(n => { const r=n.getBoundingClientRect(); return [r.left-R.left+r.width/2, r.top-R.top+r.height/2]; });
    sv.setAttribute("viewBox",`0 0 ${R.width} ${R.height}`);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for(let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i], m=(x1-x0)/2; d += ` C ${x0+m} ${y0-95}, ${x1-m} ${y1-95}, ${x1} ${y1}`; }
    sv.innerHTML = `<path d="${d}" fill="none" stroke="#FFD66B" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 16" pathLength="1"/>`;
    const trazo = svg.createDrawable(sv.querySelector("path"));
    animate(trazo,{draw:["0 0","0 1"],ease:"linear",autoplay:onScroll({target:cam,enter:"bottom bottom",leave:"top 35%",sync:true})});
  });

  /* --- Burbujas de promesas: flotan y se hinchan al pasar --- */
  seguro(() => $$(".burbuja").forEach((b,i) => {
    animate(b,{y:[0,-14],duration:3000+i*600,ease:"inOutSine",alternate:true,loop:true,delay:i*400});
    if(fino){ b.addEventListener("pointerenter",() => animate(b,{scale:1.08,duration:600,ease:"outElastic(1,.4)"}));
              b.addEventListener("pointerleave",() => animate(b,{scale:1,duration:600,ease:"outElastic(1,.5)"})); }
  }));

  /* --- Burbujas decorativas del cierre --- */
  seguro(() => $$(".cta-final").forEach(sec => {
    [["6rem","8%","16%","#FFD66B"],["4rem","82%","62%","#FFC9A6"],["8rem","74%","6%","#DDEFD6"],["3rem","18%","72%","#1E4D43"]].forEach(([s,l,t,c],i) => {
      const b = document.createElement("span"); b.className="flota-b"; b.style.cssText=`width:${s};height:${s};left:${l};top:${t};background:${c}`; sec.prepend(b);
      animate(b,{y:[0,-26],x:[0,i%2?16:-16],duration:3200+i*500,ease:"inOutSine",alternate:true,loop:true});
    });
  }));

  /* --- Botones magnéticos y cursor de gota (solo con ratón) --- */
  if(fino) seguro(() => {
    $$(".mag").forEach(el => {
      el.addEventListener("pointermove",e => {
        const r = el.getBoundingClientRect();
        animate(el,{x:(e.clientX-r.left-r.width/2)*.3,y:(e.clientY-r.top-r.height/2)*.4,duration:400,ease:"out(3)"});
      });
      el.addEventListener("pointerleave",() => animate(el,{x:0,y:0,duration:1000,ease:"outElastic(1,.45)"}));
    });
    const cur = $1(".cur"), ca = createAnimatable(cur,{x:380,y:380,scale:400,ease:"out(3)"}); utils.set(cur,{x:-100,y:-100});
    addEventListener("pointermove",e => { ca.x(e.clientX-17); ca.y(e.clientY-17); });
    document.addEventListener("pointerover",e => ca.scale(e.target.closest("a,button,.chip,.piedra,summary") ? 2 : 1));
  });

  /* --- Ayudas para la reserva (las usa app.js) --- */
  window.fxPop = sel => animate(sel,{scale:[.4,1],opacity:[0,1],delay:stagger(45),duration:800,ease:"outBack"});
  window.fxPulso = el => animate(el,{scale:[.88,1],duration:700,ease:"outElastic(1,.5)"});
  window.fxListo = el => animate(el,{scale:[1.08,1],rotate:[-2,0],duration:800,ease:"outElastic(1,.5)"});
})();
