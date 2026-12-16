/* Get Even With Corners. BMW M case study */
(function () {
class Component extends DCLogic {
  componentDidMount() { this._start(); }
  componentDidUpdate() { this._start(); }
  componentWillUnmount() {
    if (this._stop) { try { this._stop(); } catch (e) {} }
    this._stop = null;
    this._started = false;
  }
  _start() {
    if (this._started || !this._wrap) return;
    this._started = true;
    try { this._stop = this._boot(this._wrap); }
    catch (e) { try { console.error('Corners deck could not start', e); } catch (_) {} }
  }
  renderVals() {
    if (!this._hr) this._hr = (el) => {   // the film loop: muted, looping, and still for anyone who asked for less motion
      if (!el || this._hv === el) return;
      this._hv = el;
      try {
        el.muted = true; el.defaultMuted = true; el.loop = true; el.playsInline = true;
        let reduce = false;
        try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
        if (!reduce) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
      } catch (e) {}
    };
    return { deckRef: (el) => { if (el) this._wrap = el; }, heroRef: this._hr };
  }
  _boot(wrap) {
    const root = wrap.querySelector('.deck');
    if(!root) return function(){};
    root.tabIndex = 0;
    const byId = id=>wrap.querySelector('#'+id);
    const FILM_SRC = '';
    let alive = true, vis = true, ro = null, io = null;
    const timers = [], offs = [], waiting = [];
    const every = (fn, ms)=>{ const t=setInterval(fn, ms); timers.push(t); return t; };
    const raf = fn=>{ if(!alive) return; if(vis) requestAnimationFrame(fn); else waiting.push(fn); };
    const on = (el, ev, fn, opt)=>{ el.addEventListener(ev, fn, opt); offs.push(()=>el.removeEventListener(ev, fn, opt)); };
    try{
      io = new IntersectionObserver(entries=>{
        entries.forEach(en=>{
          vis = en.isIntersecting;
          if(vis){ waiting.splice(0, waiting.length).forEach(fn=>requestAnimationFrame(fn)); }
        });
      }, {rootMargin:'200px 0px'});
      io.observe(root);
    }catch(e){ io = null; }

    const F = 1000, OV = {x:0,y:0,z:-1830};
    const world = byId('world'), stage = byId('stage');
    const objs = [];

    function make(id, tpl, sx, sy, sw, z, tag, noCrop){
      const el = world.querySelector('[data-o="'+id+'"]');
      const inner = el.firstElementChild;
      const domW = (+el.getAttribute('data-w')) || inner.offsetWidth, domH = (+el.getAttribute('data-h')) || inner.offsetHeight;
      const so = F/(z-OV.z), ww = sw/so;
      const o = {id, el, inner, z, x:sx/so, y:sy/so, sx, sy, domW, domH, res:domW/ww, ww,
        ph:[Math.random()*6.28,Math.random()*6.28,Math.random()*6.28],
        per:[7+Math.random()*3, 8+Math.random()*4, 9+Math.random()*4],
        kick:0,kickT:-1e9,kx:0,ky:0, wx:0, wy:0, th:0, still:false};
      objs.push(o); return o;
    }

    // the film, deepest, in the middle of it all
    const film   = make('film', 't-film',     0,   0, 560, 1400, ['THE VERDICT','25.2048 N, 55.2708 E']); film.still = true;
    // title card, hanging in front of the whole board
    const TCAM={x:0,y:0,z:OV.z-420};
    const tcard=make('tcard','t-title',0,0,600,0,['EXHIBIT 0','THE CASE']);
    Object.assign(tcard,{z:TCAM.z+520, x:0, y:-10, res:2.5, ww:520, sx:0, sy:0});
    const qcard=make('qcard','t-q',0,0,600,0,['EXHIBIT Z','THE FLOOR']);
    Object.assign(qcard,{z:TCAM.z+520, x:0, y:-10, res:2.5, ww:520, sx:0, sy:0, showF:0});
    // the story, clockwise from the top left
    const aki    = make('aki',    't-aki',   -705,-275, 300, -150, ['EXHIBIT A','THE VO']);
    const chal   = make('chal',   't-chal',  -300,-372, 300,  -60, ['EXHIBIT B','THE CHALLENGE']);
    const arch   = make('arch',   't-sheet',  150,-320, 400,   80, ['EXHIBIT C','THE ARCHIVE']);
    const meth   = make('meth',   't-method', 600,-330, 300, -260, ['EXHIBIT D','SOUND FIRST']);
    const hook   = make('hook',   't-hook',   805, -55, 195, -380, ['EXHIBIT E','THE HOOK']);
    const go     = make('go',     't-go',     560, 125, 195, -120, ['EXHIBIT F','THE SHOOT']);
    const wait   = make('wait',   't-wait',   720, 330, 280, -520, ['EXHIBIT G','HALFWAY']);
    const page   = make('page',   't-page',   300, 300, 180, -330, ['EXHIBIT H','V1']);
    const liked  = make('liked',  't-liked',  -50, 290, 300, -470, ['EXHIBIT I','JAN 6, 2026']);
    const potato = make('potato', 't-potato',-380, 280, 170, -200, ['EXHIBIT J','IN CIRCULATION']);
    const vers   = make('vers',   't-vers',  -720, 195, 210,  -40, ['EXHIBIT K','TWO VERSIONS']);
    const board  = make('board',  't-board', -760, -30, 250, -330, ['EXHIBIT L','BOARDS AND VOICES']);

    // the cutting room floor, pieces of V1 that did not make it
    function cut(id, sx, sy, sw, z){ return make(id, null, sx, sy, sw, z, null, true); }
    const cLemon = cut('cLemon', -175, -235, 78, -420);
    const cJesus = cut('cJesus', 255, -160, 74, -560);
    const cOpera = cut('cOpera', 370, 55, 76, -600);
    const cMug = cut('cMug', -440, 55, 80, -520);
    const cHam = cut('cHam', 165, 175, 62, -640);
    const cStool = cut('cStool', -285, 120, 66, -560);
    const cScore = cut('cScore', -60, -185, 120, -480);
    const cXray = cut('cXray', -520, -240, 72, -500);
    const cGull = cut('cGull', 625, -125, 68, -600);
    const cEmp = cut('cEmp', 880, 190, 66, -440);
    const cConn = cut('cConn', 870, -335, 66, -360);

    // strings
    const links = [];
    const segEls = [...world.querySelectorAll('.seg')];
    let segAt = 0;
    function anchor(o, toward, off, corner, p){
      const W2=o.domW/2, H2=o.domH/2;
      let lx, ly;
      if(corner){ lx = Math.sign(toward.sx-o.sx)*(W2-10); ly = Math.sign(toward.sy-o.sy)*(H2-10); }
      else{
        const dx=toward.sx-o.sx, dy=toward.sy-o.sy, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, inset=14;
        const bx=-uy*off, by=ux*off, hw=W2-inset, hh=H2-inset;
        const t=Math.min((hw-Math.sign(ux)*bx)/Math.abs(ux||1e-6),(hh-Math.sign(uy)*by)/Math.abs(uy||1e-6));
        lx=bx+ux*t; ly=by+uy*t;
      }
      if(p){ p.style.left=(lx+W2)+'px'; p.style.top=(ly+H2)+'px'; }
      return {lx,ly};
    }
    function link(a,b,off,n){
      const k=links.length;
      const pinA=a.el.querySelector('.pin[data-l="'+k+'"][data-e="a"]');
      const pinB=b.el.querySelector('.pin[data-l="'+k+'"][data-e="b"]');
      const l={a,b,pa:anchor(a,b,off,a===film,pinA),pb:anchor(b,a,-off,b===film,pinB),segs:[],N:n,
               pluckA:0,pluckT:-1e9,hum:Math.random()*6.28,freq:3.2+Math.random()*1.6,fibers:[],frays:[]};
      for(let i=0;i<n;i++){ const s=segEls[segAt++]; if(s) l.segs.push({el:s}); }
      l.N=l.segs.length;
      links.push(l);
    }
    const O={film,tcard,qcard,aki,chal,arch,meth,hook,go,wait,page,liked,potato,vers,board,cLemon,cJesus,cOpera,cMug,cHam,cStool,cScore,cXray,cGull,cEmp,cConn};
    const LINKS=[["aki","chal",0,18],["chal","arch",0,18],["arch","meth",0,18],["meth","hook",0,18],["hook","go",0,18],["go","wait",0,18],["wait","page",0,18],["page","liked",0,18],["liked","potato",0,18],["potato","vers",0,18],["vers","board",0,18],["board","film",0,18],["arch","go",-24,14],["arch","go",24,14],["tcard","aki",0,16],["tcard","hook",0,16],["tcard","wait",0,16],["tcard","board",0,16],["qcard","aki",0,16],["qcard","hook",0,16],["qcard","wait",0,16],["qcard","board",0,16],["film","aki",0,14],["film","hook",0,14],["film","wait",0,14],["film","potato",0,14],["film","board",0,14],["film","chal",0,14],["film","page",0,14],["arch","meth",0,10],["arch","board",0,10],["aki","arch",0,10],["chal","meth",0,10],["arch","page",0,10],["arch","board",0,10],["meth","go",0,10],["hook","wait",0,10],["hook","page",0,10],["go","page",0,10],["wait","liked",0,10],["page","vers",0,10],["liked","vers",0,10],["potato","board",0,10],["board","aki",0,10],["meth","film",0,10],["go","film",0,10],["vers","film",0,10],["board","chal",0,10],["page","cLemon",0,10],["page","cJesus",0,10],["page","cOpera",0,10],["page","cMug",0,10],["page","cHam",0,10],["page","cStool",0,10],["page","cXray",0,10],["page","cGull",0,10],["page","cEmp",0,10],["cLemon","chal",0,10],["cLemon","cScore",0,10],["cJesus","hook",0,10],["cJesus","arch",0,10],["cOpera","go",0,10],["cMug","board",0,10],["cMug","cStool",0,10],["cHam","liked",0,10],["cHam","cScore",0,10],["cStool","potato",0,10],["cScore","film",0,10],["cScore","arch",0,10],["cXray","aki",0,10],["cXray","board",0,10],["cGull","hook",0,10],["cGull","meth",0,10],["cEmp","wait",0,10],["cEmp","hook",0,10],["cConn","meth",0,10],["cConn","hook",0,10],["cConn","cGull",0,10]];
    LINKS.forEach(d=>link(O[d[0]],O[d[1]],d[2],d[3]));

    // behind the scenes, a pinned stack that flips through on the last card
    (function(){
      const st=qcard.el.querySelector('.pstack'); if(!st) return;
      st.style.left=(qcard.domW-150)+'px'; st.style.top=(qcard.domH-128)+'px'; st.style.transformOrigin='50% 21px'; st.style.transform='rotate(4deg) scale(1.2)';
      const cards=[...st.querySelectorAll('.pp')].map(d=>{ d.r=(Math.random()-.5)*7; d.style.setProperty('--r',d.r.toFixed(2)+'deg'); return d; });
      let order=cards.slice();
      const restack=()=>order.forEach((c,i)=>{ c.style.zIndex=50-i; });
      restack();
      // the top one wiggles on the pin, slips off and drops out of frame, then rejoins the back of the stack
      let busy=false;
      every(()=>{
        if(busy || !vis || !order.length || qcard.el.style.visibility==='hidden') return;
        busy=true;
        const top=order[0], r=top.r, dir=Math.random()<.5?-1:1;
        top.style.zIndex=60;
        const an=top.animate([
          {transform:`rotate(${r}deg)`, offset:0, easing:'ease-in-out'},
          {transform:`rotate(${r+8*dir}deg)`, offset:.13, easing:'ease-in-out'},
          {transform:`rotate(${r-7*dir}deg)`, offset:.27, easing:'ease-in-out'},
          {transform:`rotate(${r+6*dir}deg)`, offset:.40, easing:'ease-in-out'},
          {transform:`rotate(${r-4*dir}deg)`, offset:.51, easing:'ease-out'},
          {transform:`translate(0px,10px) rotate(${r+4*dir}deg)`, offset:.58, easing:'cubic-bezier(.5,0,1,.55)'},
          {transform:`translate(${70*dir}px,1250px) rotate(${r+42*dir}deg)`, offset:1}
        ],{duration:2300, fill:'forwards'});
        an.onfinish=()=>{ order.push(order.shift()); restack(); an.cancel(); busy=false; };
      }, 3600);
    })();

    // marker rings, measured once the type has loaded
    function placeRings(){
      root.querySelectorAll('.ring[data-ring]').forEach(r=>{
        const v=r.getAttribute('data-ring').split(','), card=r.parentElement, t=card.querySelector('.'+v[0]); if(!t) return;
        const op=t.offsetParent, p=(!op||op===card)?{x:0,y:0}:{x:op.offsetLeft,y:op.offsetTop};
        r.style.left=(p.x+t.offsetLeft+(+v[1]))+'px'; r.style.top=(p.y+t.offsetTop+(+v[2]))+'px';
        r.style.width=(t.offsetWidth+(+v[3]))+'px'; r.style.height=(t.offsetHeight+(+v[4]))+'px';
      });
    }
    placeRings();
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>{ if(alive) placeRings(); }); }catch(e){}
    setTimeout(()=>{ if(alive) placeRings(); }, 1500);

    // fit and centre the card in the band between the top bar and the caption strip
    function focusOn(o, fill=1){
      let oy=0;
      if(fill==='fit'){ const h=o.domH+70; fill=Math.min(1680/o.domW, 740/h); oy=505-540+35; }
      const d=F/(o.res*fill), k=1/(o.res*fill);
      return {x:o.x, y:o.y-oy*k, z:o.z-d, df:d, A:46, focus:[o]}; }
    const ovView = ()=>({x:OV.x, y:OV.y, z:OV.z, df:1830, A:5, focus:objs});

    const slides = [
      {v:{x:TCAM.x,y:TCAM.y,z:TCAM.z,df:520,A:34,focus:[tcard]}, n:'00', title:true, cap:[]},
      {v:ovView(), n:'01', cap:['<b>How it started</b>','A voiceover, a camera roll and a lot of hands.','This is how corners ended up on trial.']},
      {v:focusOn(aki,'fit'),   n:'02', cap:['<b>Exhibit A, late night</b>','Aki, a few beers in, with a VO he had','been sitting on for a while. Then he sent it.','Quick, cost efficient, new. Stills, maybe a comic.']},
      {v:focusOn(chal,'fit'),   n:'03', cap:['<b>Exhibit B, the challenge</b>','How do you make a film out of photos?','Something strong enough to carry the VO.']},
      {v:focusOn(arch,'fit'),   n:'04', cap:['<b>Exhibit C, the archive</b>','What could it look like? Some of my past photography,','next to the film that inspired it most.','All Night Long, 1962.']},
      {v:focusOn(meth,'fit'),  n:'05', cap:['<b>Exhibit D, how it could sound</b>','Stills only, so the audio had to be phenomenal.','Aki sent us to Eardrum. Ralph, their CD, read it and heard','A Few Good Men, the court scene. Someone arguing','a point. He cut a mock VO to set the tone.']},
      {v:focusOn(hook,'fit'),   n:'06', cap:['<b>Exhibit E, the hook</b>','Everyone has stubbed a toe at least once.','Whoever you are, you relate.']},
      {v:focusOn(go,'fit'),     n:'07', cap:['<b>Exhibit F, the shoot</b>','The camera came everywhere.','A bunch of photos, here and there.','It took a while.']},
      {v:focusOn(wait,'fit'),   n:'08', cap:['<b>Exhibit G, halfway</b>','Something was missing. It could be more.','Which kind of killed quick and easy.']},
      {v:focusOn(page,'fit'),  n:'09', cap:['<b>Exhibit H, the vacation draft</b>','Before leaving, I put the thoughts down.','V1 had a lot of scenes. Jesus included.']},
      {v:focusOn(liked,'fit'), n:'10', cap:['<b>Exhibit I, the ego</b>','Jan 6. V1 went over with no fat trimmed.','He liked it a lot. Pinned, for my ego.']},
      {v:focusOn(potato,'fit'), n:'11', cap:['<b>Exhibit J, hot potato</b>','Shopped it around. Thomas our ACD,','Geetika our Head of Production, whoever was interested.']},
      {v:focusOn(vers,'fit'),  n:'12', cap:['<b>Exhibit K, two versions</b>','Thomas gave it another go.','Aki and Nalle played with both.']},
      {v:focusOn(board,'fit'),   n:'13', cap:['<b>Exhibit L, boards and voices</b>','Nalle went straight to storyboard. Then the final VO.','Seven artists later, something gritty was missing.','Ralph\'s mock was the one all along.']},
      {v:focusOn(film,1.2),   n:'14', cap:['<b>The verdict</b>','Get Even With Corners. A film by Serviceplan Middle East.','Directed by Nalle Sjöblad.']},
      {v:{x:TCAM.x,y:TCAM.y,z:TCAM.z,df:520,A:34,focus:[qcard]}, n:'15', title:true, cap:[]},
    ];

    const video = film.inner.querySelector('video');
    if(FILM_SRC && !FILM_SRC.startsWith('__')) video.src = FILM_SRC;
    let cf=0, cinemaOn=false;
    video.addEventListener('ended',()=>film.inner.classList.remove('playing'));
    function playFilm(){ if(!video.src) return; film.inner.classList.add('playing'); video.muted=false; video.play().catch(()=>{ video.muted=true; video.play().catch(()=>{}); }); }
    function stopFilm(){ video.pause(); film.inner.classList.remove('playing'); const c=byId('ctl'); if(c) c.classList.remove('show'); }
    const stageEl=root;
    // the film only leaves full screen on its way out if it was the one that entered it
    let autoFull=false;
    function goFull(){ try{ if(!document.fullscreenElement && stageEl.requestFullscreen) stageEl.requestFullscreen().then(()=>{ autoFull=true; }).catch(()=>{}); }catch(e){} }
    function toggleFull(){ autoFull=false; try{ if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); else stageEl.requestFullscreen().catch(()=>{}); }catch(e){} }
    const fsb=byId('fsb');
    ['click','pointerdown','touchstart','touchend'].forEach(ev=>fsb.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
    fsb.addEventListener('click',()=>{ toggleFull(); fsb.blur(); });
    if(!(document.fullscreenEnabled && root.requestFullscreen)) fsb.style.display='none';
    on(document,'fullscreenchange',()=>{ root.classList.toggle('isfs',document.fullscreenElement===root); if(!document.fullscreenElement) autoFull=false; });
    // playback controls
    const ctl=byId('ctl'), cPlay=byId('cPlay'), cMute=byId('cMute'),
          cTime=byId('cTime'), cBar=byId('cBar'), cFl=cBar.querySelector('.fl'),
          cBf=cBar.querySelector('.bf'), cHead=byId('cHead'), cTip=byId('cTip');
    const fmt=t=>{ t=Math.max(0,t||0); const m=Math.floor(t/60), x=Math.floor(t%60); return String(m).padStart(2,'0')+'.'+String(x).padStart(2,'0'); };
    let hideT=null, scrubbing=false;
    function showCtl(){ ctl.classList.add('show'); clearTimeout(hideT); hideT=setTimeout(()=>{ if(!video.paused && !scrubbing) ctl.classList.remove('show'); }, 2600); }
    function syncCtl(){
      const d=video.duration||0, f=d?video.currentTime/d:0;
      cFl.style.width=(f*100)+'%'; cHead.style.left=(f*100)+'%';
      cTime.textContent=fmt(video.currentTime)+' / '+fmt(d);
      try{ const b=video.buffered; if(b.length&&d) cBf.style.width=(b.end(b.length-1)/d*100)+'%'; }catch(e){}
      cPlay.textContent=video.paused?'Play':'Pause';
      cMute.textContent=video.muted?'Sound off':'Sound on';
    }
    ['timeupdate','play','pause','volumechange','loadedmetadata','progress','seeked'].forEach(ev=>video.addEventListener(ev,syncCtl));
    video.addEventListener('pause',showCtl); video.addEventListener('play',showCtl);
    function togglePlay(){ if(video.paused){ if(video.ended) video.currentTime=0; playFilm(); } else video.pause(); showCtl(); }
    function seekBy(dt){ video.currentTime=Math.min(Math.max(0,video.currentTime+dt),(video.duration||0)-0.05); film.inner.classList.add('playing'); showCtl(); }
    ctl.addEventListener('click',e=>e.stopPropagation());
    wrap.querySelectorAll('#world .yt').forEach(a=>['click','pointerdown','touchstart','touchend'].forEach(ev=>a.addEventListener(ev,e=>e.stopPropagation(),{passive:true})));
    ctl.addEventListener('pointerdown',e=>e.stopPropagation());
    cPlay.onclick=togglePlay;
    byId('cBack').onclick=()=>seekBy(-10);
    byId('cFwd').onclick=()=>seekBy(10);
    byId('cRestart').onclick=()=>{ video.currentTime=0; playFilm(); showCtl(); };
    cMute.onclick=()=>{ video.muted=!video.muted; showCtl(); };
    const fracAt=e=>{ const r=cBar.getBoundingClientRect(); return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)); };
    cBar.addEventListener('pointerdown',e=>{ scrubbing=true; cBar.setPointerCapture(e.pointerId); if(video.duration){ video.currentTime=fracAt(e)*video.duration; film.inner.classList.add('playing'); } syncCtl(); });
    cBar.addEventListener('pointermove',e=>{ const f=fracAt(e); cTip.style.left=(f*100)+'%'; cTip.textContent=fmt(f*(video.duration||0)); if(scrubbing&&video.duration){ video.currentTime=f*video.duration; syncCtl(); } });
    cBar.addEventListener('pointerup',()=>{ scrubbing=false; showCtl(); });
    on(root,'mousemove',()=>{ if(cinemaOn) showCtl(); });

    function exitFull(){ try{ if(autoFull && document.fullscreenElement) document.exitFullscreen().catch(()=>{}); }catch(e){} autoFull=false; }

    let cam=Object.assign({},slides[0].v), from=cam, to=cam, t0=0, dur=1, idx=0, pending=null;
    const DUR=1900;
    const ease=t=>t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2;
    const lerp=(a,b,t)=>a+(b-a)*t;

    function go_(i){
      if(i<0) i=slides.length-1; if(i>=slides.length) i=0;
      const prev=slides[idx];
      from=Object.assign({},cam); to=slides[i].v; t0=performance.now(); dur=DUR;
      // mostly a pan; only a slight lift back when the jump is long
      const span=Math.hypot(to.x-from.x,to.y-from.y);
      from.pull=(prev.v.focus.length===1 && to.focus.length===1 && to.focus[0]!==film && prev.v.focus[0]!==film)?Math.min(200, Math.max(0,(span-500)*0.12)):0;
      idx=i;
      const travel=Math.min(1.6,Math.hypot(to.x-from.x,to.y-from.y,(to.z-from.z)*.6)/900);
      const now=performance.now(), mx=to.x-from.x, my=to.y-from.y, mL=Math.hypot(mx,my)||1;
      objs.forEach(o=>{ if(o.still) return; o.kick=(0.4+travel)*(0.7+Math.random()*0.6); o.kickT=now+Math.random()*200; o.kx=-mx/mL; o.ky=-my/mL; });
      links.forEach(l=>{ l.pluckA=(0.5+travel)*(Math.random()<.5?-1:1)*(0.6+Math.random()*0.5); l.pluckT=now+120+Math.random()*260; });
      objs.forEach(o=>o.inner.classList.remove('in'));
      clearTimeout(pending);
      pending=setTimeout(()=>{ to.focus.forEach(o=>o.inner.classList.add('in')); }, DUR*0.6);
      if(!(to.focus[0]===film && to.focus.length===1)){ stopFilm(); exitFull(); }
      root.classList.toggle('titling', !!slides[i].title);
      setCaption(i);
      byId('hint').style.opacity=0;
    }

    const capEl=byId('cap'), navN=byId('nav2');
    const capBoxes=[capEl].concat([...wrap.querySelectorAll('.capout')]);
    const capSets=[...wrap.querySelectorAll('.cs')];
    let capT=null;
    function setCaption(i){
      capBoxes.forEach(b=>b.classList.add('out'));
      clearTimeout(capT);
      capT=setTimeout(()=>{
        capSets.forEach(c=>{ c.style.display=(+c.getAttribute('data-s')===i)?'':'none'; });
        navN.textContent=slides[i].n; void capEl.offsetWidth; capBoxes.forEach(b=>b.classList.remove('out'));
      },380);
    }

    let C={};
    const project=(wx,wy,wz)=>{ const d=wz-C.z, s=F/d; return {x:(wx-C.x)*s, y:(wy-C.y)*s, d, s}; };
    const blurAt=d=>Math.min(42, C.A*Math.abs(d-C.df)/d);

    function setVis(o,on){ if(o._v!==on){ o.el.style.visibility=on?'visible':'hidden'; o.el.classList.toggle('off',!on); o._v=on; } }
    const segVis=(sg,on)=>{ if(sg.v!==on){ sg.el.style.visibility=on?'visible':'hidden'; sg.v=on; } };
    function frame(now){
      const t=Math.min(1,(now-t0)/dur), e=ease(t);
      if(from!==to){
        cam={ x:lerp(from.x,to.x,e), y:lerp(from.y,to.y,e), z:lerp(from.z,to.z,e)-(from.pull||0)*Math.sin(Math.PI*e),
              df:lerp(from.df,to.df,e), A:lerp(from.A,to.A,e) };
        if(t>=1) from=to;
      }
      const s=now/1000;
      const settled = from===to && to.focus.length===1;
      const fo = settled ? to.focus[0] : null;
      // cinema, everything else fades and the film takes the screen
      const ct = (to.focus.length===1 && to.focus[0]===film) ? (t>0.7?1:0) : 0;
      cf += (ct-cf)*(ct?0.035:0.08); if(Math.abs(ct-cf)<0.002) cf=ct;
      if(cf>0.5 && !cinemaOn){ cinemaOn=true; root.classList.add('cinema'); setTimeout(()=>{ if(cinemaOn) playFilm(); }, 900); }
      if(cf<0.5 && cinemaOn){ cinemaOn=false; root.classList.remove('cinema'); }
      const dr=1-cf;
      C={ x:cam.x+(Math.sin(s*.23)*9+Math.sin(s*.11)*5)*dr, y:cam.y+Math.cos(s*.19)*6*dr, z:cam.z, df:cam.df, A:cam.A };

      for(const o of objs){
        let ox=0, oy=0, th=0;
        if(!o.still){
          const amp=o.ww*0.006;
          ox=amp*Math.sin(2*Math.PI*s/o.per[0]+o.ph[0]);
          oy=amp*0.8*Math.sin(2*Math.PI*s/o.per[1]+o.ph[1]);
          th=0.003*Math.sin(2*Math.PI*s/o.per[2]+o.ph[2]);
          const kt=(now-o.kickT)/1000;
          if(kt>0){ const k=o.kick*Math.exp(-kt/0.65)*Math.sin(kt*11); ox+=o.kx*k*o.ww*0.035; oy+=o.ky*k*o.ww*0.035; th+=k*0.012*o.kx; }
        }
        o.fz = (o.fz||0) + (((o===fo)?1:0) - (o.fz||0))*0.06;
        if(o.fz>0.001){ th*=1-o.fz; ox*=1-0.85*o.fz; oy*=1-0.85*o.fz; }
        if(o===fo && o.fz>0.985){ th=0; }
        o.wx=o.x+ox; o.wy=o.y+oy; o.th=th;
        const p=project(o.wx,o.wy,o.z);
        if(p.d<60){ setVis(o,false); continue; }
        const k=p.s/o.res, bb=blurAt(p.d), b=(o===fo||bb<1)?0:Math.round(bb*2)/2;
        const fade = o===film ? 1 : dr;
        if(o===tcard||o===qcard){ const want = ((idx===slides.length-1)===(o===qcard))?1:0; o.showF=(o.showF??1)+(want-(o.showF??1))*0.08; }
        const near = (o===tcard||o===qcard) ? Math.min(1,Math.max(0,(p.d-260)/220))*o.showF : (p.d<320?Math.max(0,(p.d-60)/260):1);
        // skip anything that cannot be seen, fully off the stage or faded out
        const rr=k*(Math.hypot(o.domW,o.domH)/2+90)+b*3;
        const on = near>=0.01 && fade>=0.01 && p.x+rr>-960 && p.x-rr<960 && p.y+rr>-540 && p.y-rr<540;
        if(!on){ setVis(o,false); if(o!==fo) o._crisp=false; continue; }
        const tx=p.x-o.domW/2, ty=p.y-o.domH/2;
        o.el.style.transform = th ? `translate3d(${tx}px,${ty}px,0) scale(${k}) rotate(${th}rad)` : `translate(${Math.round(tx*2)/2}px,${Math.round(ty*2)/2}px) scale(${k})`;
        if(o===fo && o.fz>0.985 && !o._crisp){ o._crisp=true; o.el.style.willChange='transform'; raf(()=>{ o.el.style.willChange='auto'; }); }
        if(o!==fo) o._crisp=false;
        if(o._b!==b){ o.el.style.filter=b>.4?`blur(${b}px)`:'none'; o._b=b; }
        const op=near*fade; if(o._o!==op){ o.el.style.opacity=op; o._o=op; }
        const zi=Math.round(50000-p.d); if(o._z!==zi){ o.el.style.zIndex=zi; o._z=zi; }
        setVis(o,true);
      }

      for(const l of links){
        const ends=[[l.a,l.pa],[l.b,l.pb]].map(([o,pa])=>{
          const c=Math.cos(o.th), sn=Math.sin(o.th), lx=pa.lx/o.res, ly=pa.ly/o.res;
          return {x:o.wx+lx*c-ly*sn, y:o.wy+lx*sn+ly*c, z:o.z};
        });
        const A_=ends[0], B_=ends[1];
        const lxy=Math.hypot(B_.x-A_.x,B_.y-A_.y)||1, nx=-(B_.y-A_.y)/lxy, ny=(B_.x-A_.x)/lxy;
        const len=Math.hypot(B_.x-A_.x,B_.y-A_.y,B_.z-A_.z);
        const pt=(now-l.pluckT)/1000;
        const pl = pt>0 ? l.pluckA*len*0.012*Math.exp(-pt/0.75) : 0;
        let prev=null; const pts=[];
        for(let i=0;i<=l.N;i++){
          const u=i/l.N;
          let dsp = len*0.0007*Math.sin(Math.PI*u)*Math.sin(2*Math.PI*0.6*s+l.hum);
          if(pl) dsp += pl*(Math.sin(Math.PI*u)*Math.sin(2*Math.PI*l.freq*pt) + 0.3*Math.sin(2*Math.PI*u)*Math.sin(2*Math.PI*l.freq*2.1*pt));
          const P=project(lerp(A_.x,B_.x,u)+nx*dsp, lerp(A_.y,B_.y,u)+ny*dsp, lerp(A_.z,B_.z,u)); pts.push(P);
          if(prev){
            const sg=l.segs[i-1], st=sg.el.style;
            const sh=Math.min(l.a.showF??1,l.b.showF??1);
            if(prev.d<120||P.d<120||dr<0.01||sh<0.01
               || Math.max(P.x,prev.x)<-980 || Math.min(P.x,prev.x)>980 || Math.max(P.y,prev.y)<-560 || Math.min(P.y,prev.y)>560){ segVis(sg,false); prev=P; continue; }
            const dx=P.x-prev.x, dy=P.y-prev.y, Lg=Math.hypot(dx,dy)+0.8, md=(P.d+prev.d)/2;
            const b=Math.round(blurAt(md)*0.8*2)/2;
            let thick=Math.max(1.4,Math.min(4,2.1*Math.sqrt(F/md/0.55)));
            if(l.frays.length){ const um=(i-0.5)/l.N; for(const fu of l.frays) if(Math.abs(um-fu)<0.6/l.N) thick*=0.55; }
            const h=thick + b*0.55;
            // a fixed 100x10 box, sized by the transform alone, so the browser never re-lays out or re-paints it
            st.transform=`translate3d(${prev.x}px,${prev.y+h/2-5}px,0) rotate(${Math.atan2(dy,dx)}rad) scale(${Lg/100},${h/10})`;
            const op=(b>.4?Math.max(.14,1/(1+b/5)):1)*dr*sh; if(sg.o!==op){ st.opacity=op; sg.o=op; }
            const zi=Math.round(50000-md); if(sg.z!==zi){ st.zIndex=zi; sg.z=zi; }
            segVis(sg,true);
          }
          prev=P;
        }
        for(const fb of l.fibers){
          const fi=fb.u*l.N, i0=Math.min(l.N-1,Math.floor(fi)), f=fi-i0, a=pts[i0], c=pts[i0+1], st=fb.el.style;
          if(!a||!c||a.d<120||c.d<120){ st.visibility='hidden'; continue; }
          const x=a.x+(c.x-a.x)*f, y=a.y+(c.y-a.y)*f, md=a.d+(c.d-a.d)*f, dir=Math.atan2(c.y-a.y,c.x-a.x);
          const sc=Math.min(2.6,F/md/0.55), b=Math.round(blurAt(md)*0.8*2)/2;
          const shake = pl ? 0.5*Math.sin(2*Math.PI*l.freq*pt+fb.ph)*Math.min(1,Math.abs(pl)/(len*0.01)) : 0;
          const ang=dir+fb.ang+fb.wob*Math.sin(s*2.3+fb.ph)+shake;
          st.visibility='visible';
          st.width=(fb.len*sc)+'px';
          st.height=(Math.max(0.6,0.75*Math.sqrt(sc))*fb.th + b*0.4)+'px';
          st.transform=`translate3d(${x}px,${y}px,0) rotate(${ang}rad)`;
          st.opacity=b>.4?Math.max(.08,0.7/(1+b/4)):0.7;
          st.zIndex=Math.round(50000-md)+1;
        }
      }
      raf(frame);
    }

    function fit(){ const w=root.clientWidth, h=root.clientHeight; if(!w||!h) return; const sc=Math.min(w/1920,h/1080); stage.style.transform=`translate(${(w-1920*sc)/2}px,${(h-1080*sc)/2}px) scale(${sc})`; }
    try{ ro=new ResizeObserver(()=>fit()); ro.observe(root); }catch(e){ on(window,'resize',fit); }
    fit();
    on(root,'keydown',e=>{
      if(e.target!==root && e.target.closest && e.target.closest('a,button')) return;
      if(cinemaOn && video.src){
        const k=e.key.toLowerCase();
        if(k===' '||k==='k'){ e.preventDefault(); togglePlay(); return; }
        if(k==='j'){ seekBy(-10); return; }
        if(k==='l'){ seekBy(10); return; }
        if(k===','){ seekBy(-1/25); return; }
        if(k==='.'){ seekBy(1/25); return; }
        if(k==='m'){ video.muted=!video.muted; showCtl(); return; }
        if(k==='0'||k==='home'){ e.preventDefault(); video.currentTime=0; playFilm(); showCtl(); return; }
      }
      if(e.key==='f'||e.key==='F'){ if(!e.metaKey&&!e.ctrlKey){ e.preventDefault(); toggleFull(); } return; }
      if(['ArrowRight','ArrowDown',' ','PageDown','Enter'].includes(e.key)){ e.preventDefault(); go_(idx+1); }
      else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){ e.preventDefault(); go_(idx-1); }
      else if(e.key==='Home') go_(0); else if(e.key==='End') go_(slides.length-1);
    });
    on(root,'click',e=>{ try{ root.focus({preventScroll:true}); }catch(_){} if(cinemaOn && video.src){ togglePlay(); return; } const rr=root.getBoundingClientRect(); (e.clientX-rr.left<rr.width*0.25)?go_(idx-1):go_(idx+1); });
    let tx=null; on(root,'touchstart',e=>{ tx=e.touches[0].clientX; },{passive:true});
    on(root,'touchend',e=>{ if(tx===null) return; const dx=e.changedTouches[0].clientX-tx; if(Math.abs(dx)>40) go_(idx+(dx<0?1:-1)); tx=null; });

    // magnifying glasses drifting over the screenshots
    const mags=[...wrap.querySelectorAll('#world .mag')].map((m,i)=>{
      const [x0,x1,y0,y1]=m.dataset.scan.split(',').map(Number);
      return {m, g:m.querySelector('.glass'), card:m.closest('.obj'), x0,x1,y0,y1, ph:i*2.1};
    });
    (function scan(now){
      const t=now/1000, R=115, Z=2;
      for(const q of mags){
        if(q.card.style.visibility==='hidden') continue;
        const cx=q.x0+(q.x1-q.x0)*(0.5-0.5*Math.cos(2*Math.PI*(t+q.ph)/8));
        const cy=q.y0+(q.y1-q.y0)*(0.5-0.5*Math.cos(2*Math.PI*(t+q.ph)/48));
        q.m.style.transform=`translate(${cx-R}px,${cy-R}px)`;
        q.g.style.backgroundPosition=`${-(cx*Z-R)}px ${-(cy*Z-R)}px`;
      }
      raf(scan);
    })(performance.now());

    let tcF=0;
    every(()=>{ if(!root.classList.contains('titling')) return; tcF^=1; tcard.inner.classList.toggle('alt',!!tcF);
      const fr=tcard.inner.querySelector('.tframe'); fr.style.transform=`translate(${(Math.random()-.5)*3}px,${(Math.random()-.5)*3}px)`; }, 190);
    // whack-a-toe on the final card
    // WHACK-A-TOE : a 1-bit, Playdate-style attract-mode game. 400x240, rendered then ordered-dithered.
    function WhackAToe(canvas){
      const W=400,H=240; canvas.width=W; canvas.height=H;
      const out=canvas.getContext('2d');
      const off=document.createElement('canvas'); off.width=W; off.height=H;
      const c=off.getContext('2d',{willReadFrequently:true});
      const DARK=[44,42,37], LIGHT=[182,179,170];
      const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+0.5)*16);
      const FONT='"Silkscreen","VT323",monospace';
      const gray=v=>{const k=Math.round(v*255);return `rgb(${k},${k},${k})`;};
      const B='#000', Wt='#fff';
      // ---- 1-bit patterns (pixel exact, Playdate style) ----
      const mkPat=(rows)=>{const n=rows.length,p=document.createElement('canvas');p.width=rows[0].length;p.height=n;const x=p.getContext('2d');
        rows.forEach((r,y)=>[...r].forEach((ch,i)=>{x.fillStyle=ch==='#'?B:Wt;x.fillRect(i,y,1,1);}));return c.createPattern(p,'repeat');};
      const P={
        diag: mkPat(['#.......','.#......','..#.....','...#....','....#...','.....#..','......#.','.......#']),
        dots: mkPat(['#...','....','..#.','....']),
        felt: mkPat(['#.......','........','....#...','........']),
        dark: mkPat(['#.#.','.###','#.#.','###.']),
        half: mkPat(['#.','.#']),
        hstripe: mkPat(['####','....','....','....']),
      };
      // ---- layout ----
      const holes=[
        {x:124,y:122,rx:31,ry:9,s:.8},{x:200,y:122,rx:31,ry:9,s:.8},{x:276,y:122,rx:31,ry:9,s:.8},
        {x:94,y:190,rx:40,ry:13,s:1},{x:200,y:190,rx:40,ry:13,s:1},{x:306,y:190,rx:40,ry:13,s:1}];
      holes.forEach(h=>{h.up=0;h.tgt=0;h.state='down';h.t=0;h.hurt=0;h.wig=Math.random()*6;h.band=0;});
      let score=347, hi=9999, shake=0, fx=[], tNow=0, clock=59;
      const ham={gx:330,gy:230,ang:-1.4,tx:330,ty:230,ta:-1.4,phase:'idle',pt:0,target:null,smear:[]};
      const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
      const backOut=t=>{const s=1.9;t=Math.min(1,Math.max(0,t))-1;return t*t*((s+1)*t+s)+1;};
      // ---- drawing helpers ----
      function outline(w=2){c.lineWidth=w;c.strokeStyle=B;c.lineJoin='round';c.lineCap='round';c.stroke();}
      function ell(x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);}
      function text(str,x,y,size,col,align='left',bold=true){c.font=`${bold?700:400} ${size}px ${FONT}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(str,x,y);}
      function burst(x,y,r1,r2,n,rot){c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,r=i%2?r2:r1;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
      function star4(x,y,r){c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.38:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();}
  
      function drawStage(){
        // wall
        c.fillStyle=Wt;c.fillRect(0,0,W,H);
        c.fillStyle=P.diag;c.fillRect(0,22,W,70);
        // marquee sign with chasing bulbs
        const mx=118,my=28,mw=164,mh=34;
        c.fillStyle=B;c.beginPath();c.roundRect(mx-3,my-3,mw+6,mh+6,9);c.fill();
        c.fillStyle=Wt;c.beginPath();c.roundRect(mx,my,mw,mh,7);c.fill();outline(2);
        const bulbs=18;for(let i=0;i<bulbs;i++){const f=i/bulbs;let bx,by;
          const per=2*(mw+mh),d=f*per; if(d<mw){bx=mx+d;by=my;}else if(d<mw+mh){bx=mx+mw;by=my+d-mw;}else if(d<2*mw+mh){bx=mx+mw-(d-mw-mh);by=my+mh;}else{bx=mx;by=my+mh-(d-2*mw-mh);}
          const on=((i+Math.floor(tNow*8))%3)===0; ell(bx,by,2.4,2.4);c.fillStyle=on?Wt:B;c.fill();if(on)outline(1.2);}
        text('WHACK-A-TOE',200,my+23,16,B,'center');
        // posts
        c.fillStyle=B;c.fillRect(60,62,6,26);c.fillRect(334,62,6,26);
        // board (perspective table)
        c.beginPath();c.moveTo(62,84);c.lineTo(338,84);c.lineTo(392,226);c.lineTo(8,226);c.closePath();
        c.fillStyle=Wt;c.fill();c.fillStyle=P.felt;c.fill();outline(2);
        // inner rim line
        c.beginPath();c.moveTo(72,90);c.lineTo(328,90);c.lineTo(378,220);c.lineTo(22,220);c.closePath();c.lineWidth=1;c.strokeStyle=B;c.stroke();
        // front face
        c.beginPath();c.moveTo(8,226);c.lineTo(392,226);c.lineTo(392,240);c.lineTo(8,240);c.closePath();c.fillStyle=P.dark;c.fill();outline(2);
        c.fillStyle=Wt;c.fillRect(24,231,40,2);
      }
      function holeBack(h){ // dark pit + back rim
        ell(h.x,h.y+2,h.rx+4,h.ry+3.5);c.fillStyle=B;c.fill();
        ell(h.x,h.y,h.rx+3,h.ry+3);c.fillStyle=Wt;c.fill();c.fillStyle=P.half;c.fill();outline(2);
        ell(h.x,h.y,h.rx,h.ry);c.fillStyle=B;c.fill();
        c.save();ell(h.x,h.y,h.rx,h.ry);c.clip();ell(h.x,h.y+h.ry*0.9,h.rx*1.05,h.ry*1.3);c.fillStyle=P.dark;c.fill();ell(h.x,h.y+h.ry*1.3,h.rx*.9,h.ry*1.25);c.fillStyle=B;c.fill();c.restore();
      }
      function holeFront(h){ // lower half of rim drawn over the toe
        c.save();c.beginPath();c.rect(h.x-h.rx-8,h.y,h.rx*2+16,h.ry+8);c.clip();
        ell(h.x,h.y,h.rx+3,h.ry+3);c.fillStyle=Wt;c.fill();c.fillStyle=P.half;c.fill();outline(2);
        ell(h.x,h.y,h.rx,h.ry);c.fillStyle=B;c.fill();
        c.restore();
        c.save();c.beginPath();c.rect(h.x-h.rx-8,h.y+1,h.rx*2+16,h.ry+8);c.clip();
        ell(h.x,h.y,h.rx+3,h.ry+3);outline(2);c.restore();
      }
      function drawToe(h){
        if(h.up<=0.01) return;
        const s=h.s, tw=42*s, maxH=60*s;
        let sx=1, sy=1;
        if(h.state==='hit'){const k=Math.min(1,h.t/0.09); sy=1-0.48*Math.sin(Math.min(1,k)*Math.PI/2); sx=1+0.32*(1-sy)/0.48;}
        const lean = h.state==='taunt'? Math.sin(tNow*22)*0.18 : Math.sin(tNow*3+h.wig)*0.04;
        const baseY=h.y+4, top=baseY-h.up*maxH*sy - 6*s;
        c.save();
        c.beginPath();c.rect(h.x-tw*2,0,tw*4,h.y);c.clip();
        c.translate(h.x,baseY);c.rotate(lean);c.scale(sx,1);c.translate(-h.x,-baseY);
        const L=h.x-tw/2, R=h.x+tw/2, capR=tw/2, capY=capR*.82;
        // body: big-toe tip, wide and slightly flattened
        const toePath=()=>{c.beginPath();c.moveTo(L+1,baseY+4);c.bezierCurveTo(L+1,top+capY*2.2,L-tw*.05,top+capY*1.4,L-tw*.03,top+capY);c.ellipse(h.x,top+capY,capR*1.03,capY,0,Math.PI,0);c.bezierCurveTo(R+tw*.05,top+capY*1.4,R-1,top+capY*2.2,R-1,baseY+4);};
        toePath();c.closePath();
        c.fillStyle=Wt;c.fill();
        // form shading (dithered side) and knuckle
        c.save();c.clip();
        ell(R+tw*.12,top+capR*2.3,tw*.42,maxH*1.2);c.fillStyle=P.half;c.fill();
        ell(R+tw*.2,top+capR*2.3,tw*.3,maxH*1.2);c.fillStyle=P.dark;c.fill();
        c.restore();
        toePath();outline(2);
        // nail
        // nail: wide shield plate, free edge at the tip, curved cuticle below, skin folds at the sides
        const nx=h.x, yF=top+capY*.34, yC=top+capY*1.62, wF=tw*.37, wC=tw*.29;
        const nailPath=()=>{c.beginPath();
          c.moveTo(nx-wF,yF+tw*.05);
          c.quadraticCurveTo(nx,yF-tw*.17,nx+wF,yF+tw*.05);
          c.quadraticCurveTo(nx+wF*1.02,yC-tw*.16,nx+wC,yC-tw*.05);
          c.quadraticCurveTo(nx,yC+tw*.11,nx-wC,yC-tw*.05);
          c.quadraticCurveTo(nx-wF*1.02,yC-tw*.16,nx-wF,yF+tw*.05);c.closePath();};
        // skin fold: dithered crescent hugging the nail, darker at the sides and cuticle
        c.save();c.translate(nx,(yF+yC)/2);c.scale(1.18,1.14);c.translate(-nx,-(yF+yC)/2);nailPath();c.restore();
        c.fillStyle=P.half;c.fill();
        nailPath();c.fillStyle=Wt;c.fill();
        c.save();nailPath();c.clip();
          // free edge band at the tip
          c.beginPath();c.moveTo(nx-wF,yF+tw*.13);c.quadraticCurveTo(nx,yF-tw*.06,nx+wF,yF+tw*.13);c.lineWidth=1.3;c.strokeStyle=B;c.stroke();
          // slight shade on the far side of the plate
          c.fillStyle=P.dots;c.fillRect(nx+wF*.45,yF+tw*.16,wF,yC-yF);
          // faint plate grain, then a clean gloss streak cut through it
          c.fillStyle=P.felt;c.fillRect(nx-wF-2,yF+tw*.15,wF*2+4,yC-yF+tw*.2);
          c.beginPath();c.moveTo(nx-wF*.5,yF+tw*.22);c.quadraticCurveTo(nx-wF*.6,(yF+yC)/2,nx-wF*.42,yC-tw*.12);c.lineWidth=3;c.strokeStyle=Wt;c.stroke();
          // fine longitudinal ridges
          [-.15,.12].forEach(o=>{c.beginPath();c.moveTo(nx+o*tw,yF+tw*.22);c.lineTo(nx+o*tw*1.1,yC-tw*.1);c.lineWidth=.7;c.strokeStyle=B;c.setLineDash([2,3]);c.stroke();c.setLineDash([]);});
        c.restore();
        nailPath();outline(2);
        // knuckle wrinkles + toe hairs
        const ky=top+capY*3.15;
        if(ky<h.y-2){c.beginPath();c.moveTo(h.x-tw*.22,ky);c.quadraticCurveTo(h.x,ky+3,h.x+tw*.22,ky);outline(1.2);
          c.beginPath();c.moveTo(h.x-tw*.16,ky+4);c.quadraticCurveTo(h.x,ky+6.5,h.x+tw*.16,ky+4);outline(1.2);
          [[-.34,-1],[-.27,-1],[.27,1],[.34,1]].forEach(([o,d])=>{c.beginPath();c.moveTo(h.x+o*tw,ky+1);c.lineTo(h.x+o*tw+d*2.5,ky-4);outline(1);});}
        // face
        const fy=top+capY*2.35;
        if(h.state==='hit'||h.hurt>0){
          [-1,1].forEach(d=>{const ex=h.x+d*tw*.18;c.beginPath();c.moveTo(ex-3,fy-3);c.lineTo(ex+3,fy+3);c.moveTo(ex+3,fy-3);c.lineTo(ex-3,fy+3);outline(1.6);});
          c.beginPath();for(let i=0;i<=6;i++){c.lineTo(h.x-6+i*2,fy+8+(i%2?2:0));}outline(1.3);
        } else {
          const look=h.state==='taunt'?2:0;
          [-1,1].forEach(d=>{const ex=h.x+d*tw*.18+look;ell(ex,fy,2.2,3);c.fillStyle=B;c.fill();
            c.beginPath();c.moveTo(ex-3.5,fy-6+(d>0?-1:1));c.lineTo(ex+3.5,fy-6+(d>0?1:-1));outline(1.4);});
          c.beginPath();if(h.state==='taunt'){c.arc(h.x+look,fy+6,3.5,0,Math.PI);c.fillStyle=B;c.fill();}else{c.moveTo(h.x-4,fy+7);c.quadraticCurveTo(h.x,fy+9.5,h.x+4,fy+6);outline(1.3);}
        }
        // band-aid after a bonk
        if(h.band>0){c.save();c.translate(h.x,top+capY*1.0);c.rotate(-.5);c.beginPath();c.roundRect(-tw*.45,-4,tw*.9,8,3);c.fillStyle=Wt;c.fill();outline(1.5);
          c.fillStyle=B;[[-2,-1],[2,-1],[0,1.5],[-2,2],[2,2]].forEach(([a,b])=>c.fillRect(a-.5,b-1.5,1,1));c.restore();
          c.save();c.translate(h.x,top+capY*1.0);c.rotate(.5);c.beginPath();c.roundRect(-tw*.45,-4,tw*.9,8,3);c.fillStyle=Wt;c.fill();outline(1.5);c.restore();}
        c.restore();
      }
      function drawHammer(gx,gy,ang,s,ghost){
        c.save();c.translate(gx,gy);c.rotate(ang);c.scale(s,s);
        const len=70;
        if(ghost){c.globalAlpha=1;
          c.beginPath();c.roundRect(-4,-len-14,8,len+14,3);c.fillStyle=P.dots;c.fill();
          c.beginPath();c.roundRect(-26,-len-30,52,26,10);c.fillStyle=P.half;c.fill();c.restore();return;}
        // handle
        c.beginPath();c.roundRect(-4.5,-len,9,len+6,3);c.fillStyle=Wt;c.fill();outline(2);
        c.beginPath();c.roundRect(-5.5,-14,11,20,3);c.fillStyle=P.dark;c.fill();outline(2);
        // head: cylinder with end caps (squeaky hammer)
        const hw=50,hh=28,hy=-len-hh+4;
        c.beginPath();c.rect(-hw/2,hy,hw,hh);c.fillStyle=Wt;c.fill();
        c.fillStyle=P.half;c.fillRect(-hw/2,hy+hh*.55,hw,hh*.45);
        c.fillStyle=P.hstripe;c.fillRect(-hw/2+8,hy+3,hw-16,hh-6);
        c.beginPath();c.rect(-hw/2,hy,hw,hh);outline(2);
        [-1,1].forEach(d=>{ell(d*hw/2,hy+hh/2,7,hh/2);c.fillStyle=Wt;c.fill();if(d>0){c.fillStyle=P.dots;c.fill();}outline(2);});
        c.fillStyle=Wt;c.fillRect(-hw/2+10,hy+4,hw-26,3);
        c.restore();
      }
      function hammerPose(h){ // grip position + strike / raised angles so the lower cap lands on the toe
        const s=h.s*1.22, top=h.y+4-60*h.s-6*h.s;
        const Sx=h.x, Sy=top+3;
        const C={x:-31,y:-80}, a=-1.36;            // head almost upright at impact, flat cap down
        const rx=C.x*Math.cos(a)-C.y*Math.sin(a), ry=C.x*Math.sin(a)+C.y*Math.cos(a);
        const gx=Sx-rx*s, gy=Sy-ry*s;
        return {gx,gy,strike:a,raised:a+0.78,s,Sx,Sy,top};
      }
      // ---- director: an autoplay demo with personality ----
      let next=0.4, pending=null;
      function pick(){const free=holes.filter(h=>h.state==='down');return free[Math.floor(Math.random()*free.length)];}
      function popUp(h){h.state='up';h.t=0;h.tgt=1;h.band=0;h.hurt=0;}
      function whack(h,player){
        const pose=hammerPose(h); ham.target=h; ham.pose=pose; ham.phase='aim'; ham.pt=0;
        ham.fromx=ham.gx;ham.fromy=ham.gy;ham.froma=ham.ang;ham.player=!!player;
        ham.dodge=!player&&Math.random()<0.2;
      }
      function impact(h,hit){
        shake=0.18;
        if(hit){h.state='hit';h.t=0;h.hurt=0.9;score++;
          const w=['BONK!','OUCH!','MY TOE!','BONK!','STUBBED!'][Math.floor(Math.random()*5)];
          fx.push({k:'burst',x:ham.pose.Sx,y:ham.pose.Sy,t:0});
          fx.push({k:'word',x:ham.pose.Sx,y:ham.pose.Sy-26,w,t:0});
          fx.push({k:'stars',h,t:0});
          for(let i=0;i<6;i++)fx.push({k:'chip',x:ham.pose.Sx,y:ham.pose.Sy,vx:(Math.random()-.5)*160,vy:-60-Math.random()*90,t:0});
        } else {
          fx.push({k:'dust',x:h.x,y:h.y,t:0});fx.push({k:'word',x:h.x,y:h.y-30,w:'MISS!',t:0});
        }
      }
      canvas.addEventListener('click',e=>{
        e.stopPropagation();
        const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
        let best=null,bd=1e9;holes.forEach(h=>{const d=Math.hypot(h.x-x,(h.y-y)*.8);if(d<bd){bd=d;best=h;}});
        if(best&&ham.phase==='idle'){ if(best.state==='down'){best.state='up';best.t=0;best.tgt=1;} whack(best,true);}
      });
      canvas.addEventListener('pointerdown',e=>e.stopPropagation());
  
      function update(dt){
        if(canvas.dataset.still){holes.forEach((h,i)=>{h.state=i===4||i===1?'up':'down';h.up=i===4||i===1?1:0;h.t=1;});ham.gx=999;ham.gy=999;fx=[];tNow+=dt;return;}
        tNow+=dt; clock-=dt; if(clock<0) clock=59;
        holes.forEach(h=>{
          h.t+=dt;
          if(h.state==='up'){ h.up=backOut(h.t/0.22); }
          else if(h.state==='taunt'){ h.up=1; if(h.t>0.9){h.state='sink';h.t=0;} }
          else if(h.state==='hit'){ if(h.t>0.22){h.band=1;} if(h.t>0.5){h.state='sink';h.t=0;} }
          else if(h.state==='sink'){ h.up=Math.max(0,1-ease(h.t/0.25)); if(h.up<=0){h.state='down';h.hurt=0;} }
          else if(h.state==='duck'){ h.up=Math.max(0,1-ease(h.t/0.08)); if(h.up<=0){h.state='down';} }
          if(h.hurt>0)h.hurt-=dt;
        });
        // director
        if(ham.phase==='idle'){ next-=dt; if(next<=0){ const h=pick(); if(h){popUp(h); pending={h,t:0.22+Math.random()*0.25};} next=0.45+Math.random()*0.45; } }
        if(ham.phase!=='idle'&&Math.random()<dt*0.6){const h=pick();if(h){popUp(h);h.autoSink=0.7+Math.random()*0.4;}}
        holes.forEach(h=>{if(h.autoSink&&h.state==='up'&&h.t>h.autoSink){h.state='sink';h.t=0;h.autoSink=0;}});
        if(pending){pending.t-=dt; if(pending.t<=0&&ham.phase==='idle'){whack(pending.h);pending=null;}}
        // hammer
        const p=ham.pose;
        if(ham.phase==='aim'){ ham.pt+=dt; const k=ease(ham.pt/0.24);
          ham.gx=ham.fromx+(p.gx-ham.fromx)*k; ham.gy=ham.fromy+(p.gy-ham.fromy)*k; ham.ang=ham.froma+(p.raised+0.25-ham.froma)*k; ham.sc=p.s;
          if(ham.pt>=0.24){ham.phase='windup';ham.pt=0;} }
        else if(ham.phase==='windup'){ ham.pt+=dt; ham.ang=p.raised+0.25+0.12*Math.sin(Math.min(1,ham.pt/0.12)*Math.PI);
          if(ham.dodge && ham.pt>0.06 && ham.target.state==='up'){ham.target.state='duck';ham.target.t=0;}
          if(ham.pt>=0.12){ham.phase='strike';ham.pt=0;ham.smear=[];} }
        else if(ham.phase==='strike'){ ham.pt+=dt; const k=Math.min(1,ham.pt/0.07); const a0=p.raised+0.25; ham.ang=a0+(p.strike-a0)*k*k;
          ham.smear.push(ham.ang); if(ham.smear.length>3)ham.smear.shift();
          if(k>=1){ const h=ham.target; impact(h, h.state==='up'||h.state==='taunt'); ham.phase='hold';ham.pt=0; } }
        else if(ham.phase==='hold'){ ham.pt+=dt; ham.ang=p.strike-0.04*Math.sin(Math.min(1,ham.pt/0.1)*Math.PI);
          if(ham.pt>0.2){ham.phase='lift';ham.pt=0;
            if(ham.dodge){ const o=holes.filter(h=>h.state==='down'); const t=o[Math.floor(Math.random()*o.length)]; if(t){t.state='taunt';t.t=0;t.up=0;setTimeout(()=>{},0);} } } }
        else if(ham.phase==='lift'){ ham.pt+=dt; const k=ease(ham.pt/0.22); ham.ang=p.strike+(p.raised-p.strike)*k; if(ham.pt>=0.22){ham.phase='idle';ham.smear=[];} }
        else { ham.ang+=Math.sin(tNow*3)*0.002; }
        holes.forEach(h=>{if(h.state==='taunt'&&h.up<1){h.up=Math.min(1,h.up+dt*8);}});
        fx=fx.filter(f=>{f.t+=dt; if(f.k==='chip'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=420*dt;} return f.t<(f.k==='stars'?0.9:f.k==='word'?0.7:0.5);});
        shake=Math.max(0,shake-dt);
      }
      function drawFX(){
        fx.forEach(f=>{
          if(f.k==='burst'){const k=f.t/0.5, r=10+26*ease(k*2.2);
            if(k<0.6){burst(f.x,f.y,r,r*.5,8,f.t*2);c.fillStyle=Wt;c.fill();outline(2);burst(f.x,f.y,r*.55,r*.28,8,-f.t*3);c.fillStyle=P.half;c.fill();}
            for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,r1=r*1.05,r2=r*1.05+8*(1-k);c.beginPath();c.moveTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1);c.lineTo(f.x+Math.cos(a)*r2,f.y+Math.sin(a)*r2);outline(2);} }
          if(f.k==='word'){const k=f.t/0.7, y=f.y-14*ease(k*1.5), sc=k<0.15?backOut(k/0.15):1;
            c.save();c.translate(f.x,y);c.rotate(-0.12);c.scale(sc,sc);
            c.font=`700 16px ${FONT}`;const w=c.measureText(f.w).width+16;
            burst(0,-6,w*.62,w*.48,9,0.3);c.fillStyle=Wt;c.fill();outline(2);
            text(f.w,0,0,16,B,'center');c.restore();}
          if(f.k==='stars'){const h=f.h;const top=h.y+4-60*h.s*h.up*0.55-16;
            for(let i=0;i<3;i++){const a=f.t*9+i*2.09;const x=h.x+Math.cos(a)*22*h.s,y=top-8+Math.sin(a)*5;star4(x,y,5);c.fillStyle=Wt;c.fill();outline(1.4);}}
          if(f.k==='chip'){c.fillStyle=B;c.fillRect(Math.round(f.x),Math.round(f.y),2,2);}
          if(f.k==='dust'){const k=f.t/0.5;for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/4;ell(f.x+Math.cos(a)*(10+20*k),f.y-4+Math.sin(a)*6*k,5*(1-k)+1,4*(1-k)+1);c.fillStyle=Wt;c.fill();outline(1.4);}}
        });
      }
      function drawHUD(){
        c.fillStyle=B;c.fillRect(0,0,W,22);
        text('TOES',8,15,8,Wt,'left',false);
        c.fillStyle=Wt;c.beginPath();c.roundRect(44,4,46,14,2);c.fill();
        text(String(score).padStart(4,'0'),67,15,8,B,'center');
        const ss=String(Math.ceil(clock)).padStart(2,'0');
        text('00:'+ss,200,15,8,Wt,'center');
        text('HI',300,15,8,Wt,'left',false);
        c.fillStyle=Wt;c.beginPath();c.roundRect(318,4,46,14,2);c.fill();
        text(String(hi),341,15,8,B,'center');
        // crank indicator
        const cx=385,cy=11;ell(cx,cy,6,6);c.strokeStyle=Wt;c.lineWidth=1.5;c.stroke();
        const a=tNow*5;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*6,cy+Math.sin(a)*6);c.stroke();c.fillStyle=Wt;c.fillRect(cx+Math.cos(a)*6-1.5,cy+Math.sin(a)*6-1.5,3,3);
      }
      function render(){
        c.save();
        const sx=shake>0?(Math.random()<.5?-2:2):0, sy=shake>0?(Math.random()<.5?-2:2):0;
        c.translate(sx,sy);
        drawStage();
        const order=holes.slice().sort((a,b)=>a.y-b.y);
        order.forEach(h=>{holeBack(h);drawToe(h);holeFront(h);});
        // hammer, with motion smear while striking
        if(ham.phase==='strike'){ham.smear.slice(0,-1).forEach(a=>drawHammer(ham.gx,ham.gy,a,ham.sc||1,true));
          const p=ham.pose;for(let i=0;i<3;i++){c.beginPath();c.arc(ham.gx,ham.gy,(60+i*12)*(ham.sc||1),p.strike-.2,p.raised,false);c.lineWidth=1.5;c.strokeStyle=B;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);}}
        drawHammer(ham.gx,ham.gy,ham.ang,ham.sc||1,false);
        drawFX();
        c.restore();
        drawHUD();
        // 1-bit ordered dither
        const img=c.getImageData(0,0,W,H),d=img.data;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const L=d[i]*.3+d[i+1]*.59+d[i+2]*.11;const on=L>BAY[(y&3)*4+(x&3)];
          const col=on?LIGHT:DARK;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;}
        out.putImageData(img,0,0);
      }
      // start pose
      const p0=hammerPose(holes[4]); ham.gx=p0.gx;ham.gy=p0.gy;ham.ang=p0.raised;ham.sc=p0.s;ham.pose=p0;
      let last=performance.now(), acc=0;
      function loop(now){ const dt=Math.min(0.05,(now-last)/1000); last=now; acc+=dt;
        if(acc>=1/30){ update(acc); acc=0; const cd=canvas.closest('.obj'); if(!cd||cd.style.visibility!=='hidden') render(); }
        raf(loop);}
      render(); raf(loop);
    }
  
    wrap.querySelectorAll('#world canvas.wat').forEach(cv=>WhackAToe(cv));
    setCaption(0);
    setTimeout(()=>objs.forEach(o=>o.inner.classList.add('in')),400);
    raf(frame);

    return function(){
      alive = false;
      timers.forEach(t=>clearInterval(t));
      offs.forEach(f=>{ try{ f(); }catch(e){} });
      if(io){ try{ io.disconnect(); }catch(e){} }
      if(ro){ try{ ro.disconnect(); }catch(e){} }
    };
  }
}
;PXDC.mount(Component);
})();
