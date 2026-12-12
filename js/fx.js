/* Animaciones con anime.js v5. Si no hay anime o el usuario pide menos movimiento, la página funciona igual. */
(() => {
  const A = window.anime; if(!A) return;
  if(!document.documentElement.classList.contains("fx")) return;   // "reducir movimiento": sin animaciones
  const {animate, stagger, createTimeline, utils} = A;
  window.__fxok = true;
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const $1 = (s,c=document) => c.querySelector(s);
  const fino = matchMedia("(pointer:fine)").matches;
  const seguro = fn => { try{ fn(); }catch(e){ console.warn("fx:",e); } };

  const t0 = 150;


  /* El isotipo se abre y se ensambla al entrar en pantalla */
  const escena = $1(".cubo-escena");
  if (escena) {
    const marco = $1(".cubo-marco", escena);
    const inclinacion = $1(".cubo-inclinacion", escena);
    const reducir = matchMedia("(prefers-reduced-motion: reduce)");
    const logo = {angulo:-45,apertura:0};

    const dibujar = () => {
      marco.style.setProperty("--cubo-giro", logo.angulo + "deg");
      escena.style.setProperty("--cubo-apertura", logo.apertura);
    };
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      if (reducir.matches) return;
      const entradaLogo = createTimeline({onUpdate:dibujar});
      entradaLogo
        .add(logo, {apertura:[.72,0],duration:1650,ease:"inOut(3)"}, 0)
        .add(logo, {angulo:[-71,-45],duration:2100,ease:"out(3)"}, 0);
    }, {threshold:.35});
    observador.observe(escena);

    if (fino) {
      const orientar = (x, y) => {
        inclinacion.style.setProperty("--inclinacion-x", x + "deg");
        inclinacion.style.setProperty("--inclinacion-y", y + "deg");
      };
      escena.addEventListener("pointermove", evento => {
        if (reducir.matches) return;
        const rect = escena.getBoundingClientRect();
        orientar((.5 - (evento.clientY - rect.top) / rect.height) * 14,
          ((evento.clientX - rect.left) / rect.width - .5) * 18);
      });
      escena.addEventListener("pointerleave", () => orientar(0, 0));
    }
  }

  /* --- Aparición escalonada al hacer scroll --- */
  seguro(() => {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if(!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, hermanos = [...el.parentElement.children].filter(c => c.classList.contains("rv")), i = Math.max(0,hermanos.indexOf(el));
      const delay = Math.min(i,4)*100 + (el.closest(".hero") ? t0-300 : 0);
      animate(el,{opacity:[0,1],y:[26,0],duration:900,delay,ease:"outExpo",onComplete:()=>{ el.classList.remove("rv"); el.style.opacity=""; el.style.transform=""; }});
    }),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    $$(".rv").forEach(el => io.observe(el));
  });

  /* --- Números que cuentan --- */
  seguro(() => {
    const els = $$("[data-count]"); els.forEach(el => el.textContent = "0");
    const io = new IntersectionObserver(es => es.forEach(en => {
      if(!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, fin = +el.dataset.count, o = {v:0};
      animate(o,{v:fin,duration:1500,delay:el.closest(".hero")?t0:0,ease:"outExpo",onUpdate:()=>{ el.textContent = Math.round(o.v); },onComplete:()=>{ el.textContent = fin; }});
    }),{threshold:.6});
    els.forEach(el => io.observe(el));
  });

  /* --- Tarjetas de servicio: inclinación 3D con brillo --- */
  if(fino) seguro(() => $$(".svc").forEach(c => {
    c.addEventListener("pointermove",e => {
      const r = c.getBoundingClientRect(), px = (e.clientX-r.left)/r.width, py = (e.clientY-r.top)/r.height;
      c.style.setProperty("--ry",((px-.5)*10).toFixed(2)+"deg"); c.style.setProperty("--rx",((.5-py)*10).toFixed(2)+"deg");
      c.style.setProperty("--gx",(px*100).toFixed(1)+"%"); c.style.setProperty("--gy",(py*100).toFixed(1)+"%");
    });
    c.addEventListener("pointerleave",() => {
      const rx = parseFloat(c.style.getPropertyValue("--rx"))||0, ry = parseFloat(c.style.getPropertyValue("--ry"))||0, o = {k:1};
      animate(o,{k:0,duration:900,ease:"outElastic(1,.55)",onUpdate:()=>{ c.style.setProperty("--rx",(rx*o.k)+"deg"); c.style.setProperty("--ry",(ry*o.k)+"deg"); }});
    });
  }));

  /* --- Diagrama de arquitectura: nodos, flujo y paquetes de datos --- */
  seguro(() => {
    const dg = $1(".diag svg"); if(!dg) return;
    utils.set($$(".nd",dg),{opacity:0});
    animate($$(".pth.fl",dg),{strokeDashoffset:[0,-20],duration:1100,ease:"linear",loop:true});
    new IntersectionObserver((es,ob) => { if(!es[0].isIntersecting) return; ob.disconnect();
      animate($$(".nd",dg),{opacity:[0,1],y:[14,0],delay:stagger(180),duration:800,ease:"outExpo"});
      const viaje = (pid,kid,delay) => { const p = dg.querySelector("#"+pid), k = dg.querySelector("#"+kid), L = p.getTotalLength(), o = {t:0};
        animate(o,{t:1,duration:1400,delay,ease:"inOutSine",loop:true,loopDelay:3200,onUpdate:()=>{ const pt = p.getPointAtLength(o.t*L); k.setAttribute("cx",pt.x); k.setAttribute("cy",pt.y); k.style.opacity = (o.t<.03||o.t>.97)?0:1; }}); };
      viaje("p1","k1",900); viaje("p2","k2",2300); viaje("p3","k3",3700);
    },{threshold:.3}).observe(dg);
    $$(".pk",dg).forEach(k => k.style.opacity = 0);
  });

  /* --- Pestañas de proyectos: el contenido entra escalonado (la llama app.js) --- */
  window.fxPane = pane => seguro(() => {
    const l = $$(".l > *",pane), chips = $$(".r .chip, .r .feat li",pane);
    animate(l,{opacity:[0,1],y:[16,0],delay:stagger(70),duration:600,ease:"outCubic"});
    animate(chips,{opacity:[0,1],scale:[.85,1],delay:stagger(28,{start:150}),duration:500,ease:"outBack"});
  });

  /* --- Proceso: la canalización se llena al bajar y enciende cada paso --- */
  seguro(() => {
    const pipe = $1("#pipe"), pasos = $$(".st",pipe); if(!pipe) return;
    const tick = () => {
      const r = pipe.getBoundingClientRect(), p = Math.min(1,Math.max(0,(innerHeight*.72 - r.top)/(r.height+innerHeight*.1)));
      pipe.style.setProperty("--p",p.toFixed(3));
      pasos.forEach((s,i) => s.classList.toggle("on", p >= i/pasos.length + .06));
    };
    addEventListener("scroll",() => requestAnimationFrame(tick),{passive:true}); addEventListener("resize",tick); tick();
  });

  /* --- Tecnologías: las insignias aparecen en cascada --- */
  seguro(() => $$(".stk .row").forEach(row => {
    const t = $$(".tech",row); utils.set(t,{opacity:0});
    new IntersectionObserver((es,ob) => { if(es[0].isIntersecting){ ob.disconnect(); animate(t,{opacity:[0,1],scale:[.8,1],y:[10,0],delay:stagger(40,{start:150}),duration:600,ease:"outBack"}); } },{threshold:.4}).observe(row);
  }));

  /* --- Botones magnéticos --- */
  if(fino) seguro(() => $$(".mag").forEach(el => {
    el.addEventListener("pointermove",e => { const r = el.getBoundingClientRect(); animate(el,{x:(e.clientX-r.left-r.width/2)*.22,y:(e.clientY-r.top-r.height/2)*.3,duration:350,ease:"out(3)"}); });
    el.addEventListener("pointerleave",() => animate(el,{x:0,y:0,duration:900,ease:"outElastic(1,.45)"}));
  }));

  /* --- Paleta de comandos --- */
  window.fxAbrirPal = box => seguro(() => animate(box,{opacity:[0,1],y:[-18,0],scale:[.97,1],duration:380,ease:"outExpo"}));
  window.fxPaleta = lista => seguro(() => animate($$("li",lista),{opacity:[0,1],x:[-8,0],delay:stagger(22),duration:260,ease:"outQuad"}));

  /* --- Puntos del fondo: parallax suave --- */
  seguro(() => { const d = $1(".dots"); if(!d) return; addEventListener("scroll",() => { d.style.transform = `translateY(${(scrollY*.12).toFixed(1)}px)`; },{passive:true}); });
})();
