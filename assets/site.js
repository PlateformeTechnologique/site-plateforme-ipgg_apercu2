/* ============================================================
   Site de la plateforme technologique de l'IPGG : script unique.
   Tout le contenu est dans le HTML produit par construire.py ; ce fichier
   n'ajoute que des comportements. Chaque bloc ne s'active que si la page
   contient l'élément concerné. Voir DOSSIER-TECHNIQUE.md.
   ============================================================ */
const root=document.documentElement, $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];

/* ---------- COULEUR D'ACCENT ----------
   Le visiteur choisit parmi quatre couleurs (pastilles de l'en-tête, du menu mobile et du pied de page).
   Son choix est gardé dans le navigateur (localStorage « ipgg-couleur ») et vaut pour toutes les pages.
   Sans choix, la couleur est celle de donnees/site.txt, portée par <html data-ton-defaut>. */
let COL={};
const TONS=(window.IPGG||{}).tons||["vert","jaune","orange","bleu"], EXCLUES=(window.IPGG||{}).exclues||{}, DEPARTS=(window.IPGG||{}).departs||{};   /* fixés par construire.py */
let tonChoisi=null;   /* la couleur que le visiteur a choisie lui-même ; null tant qu'il n'a rien choisi */
function readColors(){const cs=getComputedStyle(root);
  for(const k of["wall","fluid","drop","glow","uv","brass","a","b","cell1","cell2"])COL[k]=cs.getPropertyValue("--c-"+k).trim();
  COL.bg=cs.getPropertyValue("--c-bg").trim();COL.fg=cs.getPropertyValue("--c-fg").trim();COL.muted=cs.getPropertyValue("--c-muted").trim();
  COL.font=cs.getPropertyValue("--f-body").trim()||"sans-serif"; COL.halo=parseFloat(cs.getPropertyValue("--c-halo"))||0;}
/* Chaque style a sa couleur de départ (DEPARTS, sinon celle de donnees/site.txt) et ne propose pas toutes les couleurs (EXCLUES).
   La couleur affichée est celle que le visiteur a choisie si le style la propose, sinon la couleur de départ du style. La pastille
   d'une couleur écartée disparaît ; le choix du visiteur n'est pas oublié et revient avec un style qui le propose. */
function setTon(n,garder){ if(TONS.includes(n))tonChoisi=n;
  const k=root.dataset.mode||"sombre", x=EXCLUES[k]||[], d=DEPARTS[k]||root.dataset.tonDefaut||"vert";
  const e=tonChoisi&&!x.includes(tonChoisi)?tonChoisi:!x.includes(d)?d:"vert";
  root.dataset.ton=e==="vert"?"":e; readColors();
  $$("[data-ton-set]").forEach(b=>{b.setAttribute("aria-pressed",b.dataset.tonSet===e);b.hidden=x.includes(b.dataset.tonSet)});
  const seul=TONS.filter(c=>!x.includes(c)).length<2;   /* une seule couleur possible : rien à choisir, le sélecteur disparaît */
  $$(".tons,.couleurs").forEach(g=>g.hidden=seul);
  if(garder&&tonChoisi){try{localStorage.setItem("ipgg-couleur",tonChoisi)}catch(e){}} }
$$("[data-ton-set]").forEach(b=>b.addEventListener("click",()=>setTon(b.dataset.tonSet,true)));
/* Mode du style 1 : « sombre » (fond marine) ou « clair ». Il se choisit par son nom : barre du bas de
   l'écran, pied de page, menu mobile. Le choix est gardé dans le navigateur (localStorage « ipgg-mode »). Sans choix, ou si
   donnees/site.txt dit « choix-du-style: non », le style est celui de la ligne « mode: » (<html data-mode-defaut>). */
const MODES=["sombre","clair"];
function setMode(m,garder){ if(!MODES.includes(m)||!root.hasAttribute("data-mode-choix"))m=root.dataset.modeDefaut||"sombre";
  if(m==="sombre")delete root.dataset.mode; else root.dataset.mode=m;
  $$("[data-mode-set]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.modeSet===m));
  if(garder){try{localStorage.setItem("ipgg-mode",m)}catch(e){}} setTon(); }
$$("[data-mode-set]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.modeSet,true)));
{const q=new URLSearchParams(location.search); let t=q.get("ton"), m=q.get("mode");
  try{t=t||localStorage.getItem("ipgg-couleur"); m=m||localStorage.getItem("ipgg-mode")}catch(e){}
  setMode(m, !!q.get("mode")); setTon(t);}   /* un style demandé par l'adresse (?mode=clair) est retenu pour les pages suivantes */
/* points à valider : notes cachées dans les pages, affichées à la demande */
const avB=$("#av-bouton"), avN=$$(".av-note").length;
if(avB){ if(!avN){avB.hidden=true; const s=$(".switch .sep"); if(s)s.hidden=true; if(!$(".switch [data-mode-set]"))$("#switch").hidden=true;}
  else{ $("span",avB).textContent=`À valider (${avN})`;
    const set=on=>{document.body.classList.toggle("av",on);avB.classList.toggle("on",on);try{sessionStorage.setItem("ipgg-av",on?"1":"")}catch(e){}};
    avB.onclick=()=>set(!document.body.classList.contains("av"));
    try{if(sessionStorage.getItem("ipgg-av")||new URLSearchParams(location.search).has("av"))set(true)}catch(e){} } }

/* ---------- SCHÉMAS ANIMÉS ----------
   Une fonction par procédé : (ctx, largeur, hauteur, temps en s, héros?). Le canvas porte data-scene="nom". */
const TAU=Math.PI*2;
/* Un halo seulement là où il y a de la lumière : l'insolation UV, le point focal du laser, la fluorescence, la fraise et la buse.
   --c-halo le règle : entier sur fond sombre, réduit sur fond clair. */
function glow(ctx,c,b){ if(c&&c!=="transparent"){ctx.shadowColor=c;ctx.shadowBlur=b*COL.halo}else ctx.shadowBlur=0; }
const LEGENDES=false;   /* légendes écrites dans les schémas : retirées le 17/11/2026, le texte de la page suffit. true les rétablit */
function etiquette(ctx,txt,x,y,c){ if(!LEGENDES||!txt)return; ctx.font="500 11px "+COL.font; ctx.textAlign="center"; ctx.fillStyle=c||COL.muted; ctx.fillText(txt,x,y); ctx.textAlign="start"; }
/* Aides des schémas : EZ adoucit une transition, PH(s,a,b) monte de 0 à 1 entre a et b du cycle, RND(n) est un tirage fixe,
   fondu() efface tout le dessin d'un coup (entrée et sortie de cycle), chemin() parcourt un tracé à vitesse constante. */
const EZ=x=>x<=0?0:x>=1?1:x*x*(3-2*x), PH=(s,a,b)=>EZ((s-a)/(b-a)), RND=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function fondu(ctx,w,h,a){ if(a>=1)return; ctx.save(); ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=1-Math.max(0,a); ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h); ctx.restore(); }
function chemin(pts){ const L=[0]; for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const at=d=>{d=Math.max(0,Math.min(L[L.length-1],d)); let k=1; while(k<pts.length-1&&L[k]<d)k++; const q=(d-L[k-1])/((L[k]-L[k-1])||1);
    return [pts[k-1][0]+(pts[k][0]-pts[k-1][0])*q, pts[k-1][1]+(pts[k][1]-pts[k-1][1])*q, k];};
  const trace=(ctx,d)=>{const p=at(d); ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<p[2];i++)ctx.lineTo(pts[i][0],pts[i][1]); ctx.lineTo(p[0],p[1]); ctx.stroke(); return p;};
  return {L:L[L.length-1],at,trace}; }
function teinte(c,a){ const m=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((c||"").trim()); return m?`rgba(${parseInt(m[1],16)},${parseInt(m[2],16)},${parseInt(m[3],16)},${a})`:(a>0?c:"transparent"); }
function poly(ctx,pts){ ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]); ctx.closePath(); }
const SCENES={
  /* Générateur de gouttes à focalisation d'écoulement : la phase dispersée arrive par la gauche,
     la phase continue par le haut et le bas ; le doigt se pince à la jonction. */
  droplets(ctx,w,h,t,hero){
    const cy=h*.5, ch=hero?Math.min(h*.16,110):Math.min(h*.2,90), x0=hero?w*.24:w*.3, P=.85, v=Math.max(hero?w*.11:w*.16, ch*1.15/P);
    /* Les deux canaux en un seul tracé : la couleur du liquide est translucide, deux rectangles superposés fonçaient la jonction. */
    ctx.fillStyle=COL.fluid; ctx.beginPath(); ctx.rect(0,cy-ch/2,w,ch); ctx.rect(x0-ch*.35,0,ch*.7,cy-ch/2); ctx.rect(x0-ch*.35,cy+ch/2,ch*.7,h-cy-ch/2); ctx.fill();
    ctx.strokeStyle=COL.wall; ctx.lineWidth=hero?2:1.5; ctx.beginPath();
    ctx.moveTo(0,cy-ch/2);ctx.lineTo(x0-ch*.35,cy-ch/2);ctx.lineTo(x0-ch*.35,0);
    ctx.moveTo(x0+ch*.35,0);ctx.lineTo(x0+ch*.35,cy-ch/2);ctx.lineTo(w,cy-ch/2);
    ctx.moveTo(0,cy+ch/2);ctx.lineTo(x0-ch*.35,cy+ch/2);ctx.lineTo(x0-ch*.35,h);
    ctx.moveTo(x0+ch*.35,h);ctx.lineTo(x0+ch*.35,cy+ch/2);ctx.lineTo(w,cy+ch/2); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.5;
    for(let i=0;i<14;i++){const s=((t*.35+i/14)%1);const off=(i%3-1)*ch*.18;
      ctx.beginPath();ctx.arc(x0+off,s*(cy-ch/2),1.4,0,TAU);ctx.fill();
      ctx.beginPath();ctx.arc(x0-off,h-s*(h-cy-ch/2),1.4,0,TAU);ctx.fill();}
    ctx.globalAlpha=1;
    const ph=(t%P)/P; ctx.fillStyle=COL.drop;
    const th=ch*.5; ctx.beginPath(); ctx.roundRect(-10,cy-th/2,x0-ch*.2+10,th,th/2); ctx.fill();
    const tipX=x0-ch*.2+ph*ch*.95, r=ch*.26*(.75+ph*.35), neck=th*(1-ph*.85);
    ctx.beginPath(); ctx.roundRect(x0-ch*.3,cy-neck/2,tipX-(x0-ch*.3),neck,neck/2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tipX,cy,r*1.1,r,0,0,TAU); ctx.fill();
    const n=Math.ceil(w/(v*P))+2;
    for(let k=0;k<n;k++){const age=ph*P+k*P; const x=x0+ch*.75+age*v; if(x>w+ch)continue;
      ctx.beginPath(); ctx.ellipse(x,cy,ch*.36,ch*.32,0,0,TAU); ctx.fill();}
  },
  /* Aligneur de masques : le masque se cale sur le wafer, l'UV insole toute la plaque d'un coup
     à travers le masque, puis le développement révèle les motifs (résine négative, type SU-8). */
  litho(ctx,w,h,t){
    const cx=w/2,cy=h*.47,R=Math.min(w,h)*.34,T=9,s=(t%T)/T,d=R/3.2,S=R*1.2;
    const ez=x=>x<=0?0:x>=1?1:x*x*(3-2*x), ph=(a,b)=>ez((s-a)/(b-a));
    const arrive=ph(0,.18),align=ph(.18,.36),expo=ph(.38,.41)*(1-ph(.55,.58)),leave=ph(.58,.7),
          fin=1-ph(.95,1),latent=ph(.39,.5)*fin,dev=ph(.7,.88)*fin;
    const off=w/2+S*1.3, ox=-(1-arrive)*off+arrive*(1-align)*R*.16+leave*off, oy=-arrive*(1-align)*R*.11, rot=arrive*(1-align)*.1;
    const dies=f=>{for(let gx=-R;gx<R;gx+=d)for(let gy=-R;gy<R;gy+=d)f(gx,gy)};
    const motif=(x,y)=>{const m=(d-14)/4;ctx.moveTo(x+7,y+7);for(let i=0;i<4;i++){const yy=y+7+i*m;ctx.lineTo(x+d-7,yy);ctx.lineTo(x+d-7,yy+m/2);ctx.lineTo(x+7,yy+m/2);ctx.lineTo(x+7,yy+m);}};
    const wafer=()=>{ctx.beginPath();ctx.arc(0,0,R,Math.PI/2+.3,Math.PI/2-.3+TAU);ctx.closePath();};
    const tracer=(c,al,g)=>{if(al<=0)return;ctx.strokeStyle=c;ctx.globalAlpha=al;if(g)glow(ctx,c,g);ctx.beginPath();dies(motif);ctx.stroke();ctx.shadowBlur=0;};
    ctx.save(); ctx.translate(cx,cy); ctx.lineJoin="round";
    wafer(); ctx.fillStyle=COL.wall; ctx.globalAlpha=.08; ctx.fill();
    ctx.save(); wafer(); ctx.clip(); ctx.lineWidth=1.2;
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.16; ctx.beginPath(); dies((x,y)=>ctx.rect(x+3,y+3,d-6,d-6)); ctx.stroke();
    tracer(COL.uv,.3*latent*(1-dev)); tracer(COL.a,.95*dev); tracer(COL.uv,expo,10);
    ctx.restore(); ctx.globalAlpha=1;
    ctx.strokeStyle=COL.wall; ctx.lineWidth=1.5; wafer(); ctx.stroke();
    const croix=(x,r)=>{ctx.beginPath();ctx.moveTo(x-r,0);ctx.lineTo(x+r,0);ctx.moveTo(x,-r);ctx.lineTo(x,r);ctx.stroke();};
    for(const k of[-1,1]){ctx.fillStyle=COL.bg;ctx.beginPath();ctx.arc(k*R*.8,0,8,0,TAU);ctx.fill();ctx.strokeStyle=COL.b;ctx.lineWidth=1.4;croix(k*R*.8,4.5);}
    if(s<.72){ctx.save();ctx.translate(ox,oy);ctx.rotate(rot);
      if(expo>0){ctx.fillStyle=COL.uv;ctx.globalAlpha=.2*expo;glow(ctx,COL.uv,30);ctx.fillRect(-S,-S,2*S,2*S);ctx.shadowBlur=0;}
      ctx.fillStyle=COL.wall;ctx.globalAlpha=.06;ctx.fillRect(-S,-S,2*S,2*S);
      ctx.strokeStyle=COL.wall;ctx.globalAlpha=.75;ctx.lineWidth=1.5;ctx.strokeRect(-S,-S,2*S,2*S);
      ctx.save();wafer();ctx.clip();ctx.lineWidth=1.2;tracer(COL.wall,.42*(1-expo));ctx.restore();
      ctx.globalAlpha=1;ctx.strokeStyle=COL.b;ctx.lineWidth=1.4;for(const k of[-1,1])ctx.strokeRect(k*R*.8-6.5,-6.5,13,13);
      ctx.restore();}
    ctx.restore(); ctx.globalAlpha=1;
    etiquette(ctx, s<.37?"Alignement du masque":s<.59?"Insolation UV, pleine plaque":s<.7?"":s<.95?"Développement":"", cx, h-9, s>=.37&&s<.59?COL.uv:COL.muted);
  },
  /* Profilomètre optique (interférométrie à balayage vertical). Chaque trait est un profil en travers
     des canaux. Le plan de cohérence monte : les franges passent sur chaque niveau, puis la hauteur
     mesurée s'affiche en couleur (bas / haut), comme sur la carte de l'instrument. */
  profilo(ctx,w,h,t){
    const L=26,K=120, a=-.22+Math.sin(t*.3)*.07, s=Math.min(w/76,(h-34)/46), hs=s*3.4, cx=w/2, cy=(h-20)/2+hs*.5;
    const Z=(u,v)=>{const b=Math.abs(((v*2.5+.25)%1)-.5)<.23&&u>.07&&u<.93?1:0; return b+(u-.5)*.22+(v-.5)*.1;};
    const ca=Math.cos(a),sa=Math.sin(a);
    const P=(u,v,z)=>{const x=(u-.5)*46,y=(v-.5)*34,xr=x*ca-y*sa,yr=x*sa+y*ca;return [cx+(xr-yr)*.87*s, cy+(xr+yr)*.5*s-z*hs];};
    const T=9, k=(t%T)/T, zs=-.45+Math.min(1,k/.78)*2.1, fade=1-Math.max(0,(k-.94)/.06);
    const pa=new Path2D(),pb=new Path2D(),p0=new Path2D(),fr=[];
    for(let l=0;l<L;l++){const u=l/(L-1); let z0=Z(u,0),q0=P(u,0,z0);
      for(let j=1;j<K;j++){const v=j/(K-1),z1=Z(u,v),q1=P(u,v,z1),zm=(z0+z1)/2,dz=zm-zs;
        const path=dz<0?(Math.max(z0,z1)>.5?pb:pa):p0; path.moveTo(q0[0],q0[1]); path.lineTo(q1[0],q1[1]);
        const f=Math.exp(-dz*dz/.02)*(.5+.5*Math.cos(dz*36)); if(f>.12)fr.push(q0[0],q0[1],q1[0],q1[1],f);
        z0=z1;q0=q1;}}
    ctx.lineCap="round"; ctx.lineJoin="round"; ctx.lineWidth=1.1;
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.22; ctx.stroke(p0);
    ctx.globalAlpha=.22+.6*fade; ctx.strokeStyle=COL.a; ctx.stroke(pa); ctx.strokeStyle=COL.b; ctx.stroke(pb);
    ctx.strokeStyle=COL.fg; ctx.lineWidth=2;
    for(let i=0;i<fr.length;i+=5){ctx.globalAlpha=fr[i+4];ctx.beginPath();ctx.moveTo(fr[i],fr[i+1]);ctx.lineTo(fr[i+2],fr[i+3]);ctx.stroke();}
    if(k<.78){const q=[P(0,0,zs),P(1,0,zs),P(1,1,zs),P(0,1,zs)];ctx.globalAlpha=.3;ctx.lineWidth=1;ctx.setLineDash([3,5]);
      ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(const p of q.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.stroke();ctx.setLineDash([]);}
    ctx.globalAlpha=1; ctx.lineCap="butt";
    etiquette(ctx, k<.78?"Balayage vertical, franges d'interférence":k<.94?"Carte de hauteur":"", cx, h-9);
  },
  /* Micro-fraisage vu de dessus : la fraise évide une poche dans une plaque de laiton,
     en passes concentriques de l'extérieur vers le centre. */
  usinage(ctx,w,h,t){
    const ph=Math.max(60,Math.min(h-64,340)),pw=Math.min(w*.74,ph*2.1),x0=(w-pw)/2,y0=(h-22-ph)/2, pas=Math.max(6,ph/13), fr=pas*.92;
    ctx.fillStyle=COL.brass; ctx.globalAlpha=.16; ctx.beginPath(); ctx.roundRect(x0,y0,pw,ph,6); ctx.fill();
    ctx.globalAlpha=.9; ctx.strokeStyle=COL.brass; ctx.lineWidth=1.2; ctx.stroke(); ctx.globalAlpha=1;
    const pts=[]; let ix=pw*.16,iy=ph*.2,ex=pw*.84,ey=ph*.8;
    while(ex-ix>pas&&ey-iy>pas){pts.push([ix,iy],[ex,iy],[ex,ey],[ix,ey],[ix,iy+pas]);ix+=pas;iy+=pas;ex-=pas;ey-=pas;}
    const seg=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])), tot=seg.reduce((a,b)=>a+b,0);
    const T=11, k=(t%T)/T, fin=1-Math.max(0,(k-.93)/.07), dist=Math.min(1,k/.86)*tot;
    let reste=dist, tx=x0+pts[0][0], ty=y0+pts[0][1];
    ctx.strokeStyle=COL.brass; ctx.lineWidth=fr; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.globalAlpha=.55*fin; ctx.beginPath(); ctx.moveTo(tx,ty);
    for(let i=0;i<seg.length&&reste>0;i++){const f=Math.min(1,reste/seg[i]); tx=x0+pts[i][0]+(pts[i+1][0]-pts[i][0])*f; ty=y0+pts[i][1]+(pts[i+1][1]-pts[i][1])*f; ctx.lineTo(tx,ty); reste-=seg[i];}
    ctx.stroke(); ctx.globalAlpha=1; ctx.lineCap="butt";
    if(k<.86){ // la fraise : un disque qui tourne, et les copeaux qu'elle projette
      for(let i=0;i<9;i++){const a=t*9+i*.7,r=fr*.9+((t*46+i*9)%22); ctx.fillStyle=COL.brass; ctx.globalAlpha=.8*(1-((t*46+i*9)%22)/22); ctx.fillRect(tx+Math.cos(a)*r,ty+Math.sin(a)*r,2,2);}
      ctx.globalAlpha=1; ctx.fillStyle=COL.fg; glow(ctx,COL.brass,16); ctx.beginPath(); ctx.arc(tx,ty,fr*.62,0,TAU); ctx.fill(); ctx.shadowBlur=0;
      ctx.strokeStyle=COL.bg; ctx.lineWidth=1.4; const a=t*14; ctx.beginPath(); ctx.moveTo(tx-Math.cos(a)*fr*.5,ty-Math.sin(a)*fr*.5); ctx.lineTo(tx+Math.cos(a)*fr*.5,ty+Math.sin(a)*fr*.5); ctx.stroke(); }
    etiquette(ctx, k<.86?"Évidement d'une poche, passes concentriques":k<.93?"Poche terminée":"", w/2, h-9);
  },
  /* Mélangeur en serpentin : un liquide coloré et un liquide clair entrent côte à côte, puis se mélangent par diffusion
     le long des méandres : la veine colorée pâlit pendant que l'autre se teinte, jusqu'à la même nuance.
     Le canal est creusé dans son propre trait (destination-out), pour rester juste sur n'importe quel fond. */
  melangeur(ctx,w,h,t){
    const R=3, dy=Math.min(h*.23,96), y0=Math.round((h-(R-1)*dy)/2), xL=Math.round(w*.2), xR=Math.round(w*.82), cw=2*Math.round(Math.min(dy*.42,36)/2), P=[];
    // P : l'axe du canal, rangées droites reliées par des demi-tours
    for(let r=0;r<R;r++){const y=y0+r*dy, d=r%2?-1:1, a=d>0?xL:xR, b=d>0?xR:xL;
      P.push([a,y],[b,y]);
      if(r<R-1)for(let i=1;i<36;i++){const an=-Math.PI/2+Math.PI*i/36; P.push([b+d*Math.cos(an)*dy/2,y+dy/2+Math.sin(an)*dy/2]);}}
    P.push([w+20,y0+(R-1)*dy]);
    // les deux entrées : parallèles, puis une courbe douce jusqu'à leur veine
    const N=P.length, bras=[-1,1].map(sg=>{const ya=y0+sg*dy*.46, yb=y0+sg*cw/4, x0=xL-dy*1.15, pts=[[-20,ya]];
      for(let i=0;i<=28;i++){const u=i/28; pts.push([x0+(xL-x0)*u, ya+(yb-ya)*u*u*(3-2*u)]);} return pts;});
    const trace=pts=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();};
    const op=(mode,alpha)=>{ctx.globalCompositeOperation=mode;ctx.globalAlpha=alpha;};
    // une couche sur tout le réseau, sans double épaisseur là où une entrée recouvre le canal : on efface avant de repasser
    const couche=(e,style,alpha)=>{ctx.strokeStyle=style; op("source-over",alpha); ctx.lineWidth=cw+e; trace(P);
      for(const b of bras){ctx.lineWidth=cw/2+e; op("destination-out",1); trace(b); op("source-over",alpha); trace(b);}};
    ctx.lineJoin="round"; ctx.lineCap="butt";
    couche(3.5,COL.wall,.75);                                                          // parois
    op("destination-out",1); ctx.lineWidth=cw; trace(P); ctx.lineWidth=cw/2; bras.forEach(trace);   // intérieur creusé
    couche(0,COL.fluid,1);                                                             // liquide clair
    // les deux veines, de part et d'autre de l'axe. La colorée entre par le haut et pâlit ; l'autre se teinte. Chacune est un
    // seul trait, et son dégradé descend d'une rangée à l'autre : aucune reprise, donc aucun raccord.
    const V=[[],[]]; for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;
      V[0].push([P[i][0]-nx*cw/4,P[i][1]-ny*cw/4]); V[1].push([P[i][0]+nx*cw/4,P[i][1]+ny*cw/4]);}
    const hex=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(COL.drop), teinte=a=>hex?`rgba(${parseInt(hex[1],16)},${parseInt(hex[2],16)},${parseInt(hex[3],16)},${a})`:COL.drop;
    const degrade=(a0,a1)=>{const g=ctx.createLinearGradient(0,y0+cw/2,0,y0+(R-1)*dy-cw/2); g.addColorStop(0,teinte(a0)); g.addColorStop(1,teinte(a1)); return g;};
    op("source-over",hex?1:.6); ctx.lineWidth=cw/2;
    ctx.strokeStyle=degrade(.85,.46); glow(ctx,COL.drop,9); trace(bras[0].slice(0,-1).concat(V[0])); ctx.shadowBlur=0;
    if(hex){ctx.strokeStyle=degrade(0,.44); trace(V[1]);}
    // traceurs entraînés par l'écoulement. Section constante, donc débit et vitesse moyenne constants, virages compris :
    // ils avancent selon la distance parcourue le long de l'axe (D), plus vite au centre que près des parois (Poiseuille).
    const D=[0]; for(let i=1;i<N;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    ctx.fillStyle=COL.fg; op("source-over",.75);
    for(let i=0;i<16;i++){const o=(((i*.618)%1)-.5)*cw*.62, prof=1-Math.pow(o/(cw/2),2), d=(((i*.381)%1)+t*.028*prof)%1*D[N-1];
      let k=1; while(k<N-1&&D[k]<d)k++;
      const a=P[k-1], b=P[k], l=D[k]-D[k-1]||1, q=(d-D[k-1])/l, nx=-(b[1]-a[1])/l, ny=(b[0]-a[0])/l;
      ctx.beginPath(); ctx.arc(a[0]+(b[0]-a[0])*q+nx*o,a[1]+(b[1]-a[1])*q+ny*o,Math.max(1.4,cw*.055),0,TAU); ctx.fill();}
    ctx.globalAlpha=1; etiquette(ctx,"Mélangeur en serpentin",w/2,y0+(R-1)*dy+cw/2+26);
  },
  /* Micro-usinage du verre au laser femtoseconde, vu en coupe : l'objectif focalise le faisceau dans l'épaisseur de la plaque
     et le point focal, en se déplaçant, écrit un canal enterré puis ses deux accès vers la surface. Cycle de 9 s. */
  femto(ctx,w,h,t){
    const T=9, p=(t%T)/T, gx=w*.12, gw=w*.76, gy=h*.46, gh=Math.min(h*.4,160), yc=gy+gh*.62, xa=gx+gw*.2, xb=gx+gw*.8;
    const trajet=[[xa,gy],[xa,yc],[xb,yc],[xb,gy]], L=[0]; for(let i=1;i<4;i++)L.push(L[i-1]+Math.hypot(trajet[i][0]-trajet[i-1][0],trajet[i][1]-trajet[i-1][1]));
    const ecrit=Math.min(1,p/.78)*L[3], fondu=p>.9?1-(p-.9)/.1:1;      // écriture, pause, puis le tracé s'efface
    let k=1; while(k<3&&L[k]<ecrit)k++; const q=(ecrit-L[k-1])/(L[k]-L[k-1]), fx=trajet[k-1][0]+(trajet[k][0]-trajet[k-1][0])*q, fy=trajet[k-1][1]+(trajet[k][1]-trajet[k-1][1])*q;
    // la plaque de verre
    ctx.fillStyle=COL.fluid; ctx.fillRect(gx,gy,gw,gh);
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.75; ctx.lineWidth=1.5; ctx.strokeRect(gx,gy,gw,gh);
    // ce qui est déjà écrit
    ctx.globalAlpha=.9*fondu; ctx.strokeStyle=COL.drop; ctx.lineWidth=Math.max(3,gh*.07); ctx.lineJoin="round"; ctx.lineCap="round";
    ctx.beginPath(); ctx.moveTo(trajet[0][0],trajet[0][1]); for(let i=1;i<k;i++)ctx.lineTo(trajet[i][0],trajet[i][1]); ctx.lineTo(fx,fy); ctx.stroke();
    if(p<.78){
      // l'objectif, au-dessus du point focal, et le faisceau qui converge
      const oy=h*.05, oh=Math.min(h*.22,72), ow=Math.min(w*.17,76), demi=ow*.34;
      ctx.globalAlpha=.8; ctx.strokeStyle=COL.wall; ctx.lineWidth=1.5; ctx.lineJoin="miter";
      ctx.beginPath(); ctx.moveTo(fx-ow/2,oy); ctx.lineTo(fx+ow/2,oy); ctx.lineTo(fx+ow/2,oy+oh*.6); ctx.lineTo(fx+demi,oy+oh); ctx.lineTo(fx-demi,oy+oh); ctx.lineTo(fx-ow/2,oy+oh*.6); ctx.closePath(); ctx.stroke();
      const g=ctx.createLinearGradient(0,oy+oh,0,fy); g.addColorStop(0,"transparent"); g.addColorStop(1,COL.drop);
      ctx.globalAlpha=.42; ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(fx-demi,oy+oh); ctx.lineTo(fx+demi,oy+oh); ctx.lineTo(fx,fy); ctx.closePath(); ctx.fill();
      // le point focal : une impulsion sur deux plus vive
      const vif=.75+.25*Math.sin(t*38);
      ctx.globalAlpha=vif; ctx.fillStyle=COL.fg; glow(ctx,COL.drop,18); ctx.beginPath(); ctx.arc(fx,fy,Math.max(2.4,gh*.035),0,TAU); ctx.fill(); ctx.shadowBlur=0;
    }
    ctx.globalAlpha=1; etiquette(ctx,"Silice fondue",gx+gw/2,gy+gh+20);
  },
  /* Culture cellulaire et microscopie, vue de dessus : des cellules adhérentes tapissent le fond d'un canal. Le champ du
     microscope se déplace le long du canal ; ce qu'il couvre apparaît en fluorescence, sur fond noir : noyaux bleus,
     et deux populations marquées, l'une en vert, l'autre en rose. Ces trois couleurs sont celles des fluorophores,
     elles ne suivent pas la couleur d'accent du site. */
  micro(ctx,w,h,t){
    const ch=Math.min(h*.62,h-70), y0=(h-ch)/2, s=ch/3, nx=Math.ceil(w/s)+2, R=ch*.56, cx=w*(.5+.3*Math.sin(t*.32)), cy=y0+ch/2;
    const FL=["#5aa2ff","#3bd485","#ff5f96"], fond=()=>{ctx.globalAlpha=1; ctx.fillStyle=COL.fluid; ctx.fillRect(0,y0,w,ch);};
    // trois rangées en quinconce ; position, taille et orientation tirées d'une suite fixe ; chaque cellule respire un peu
    const cellules=vif=>{for(let j=0;j<3;j++)for(let i=-1;i<nx;i++){const n=i*7+j*13+50, a=(n*.6180339)%1, b=(n*.7548777)%1, c=(n*.5698403)%1;
      const x=(i+(j%2?.5:0)+(a-.5)*.36)*s, y=y0+(j+.5+(b-.5)*.3)*s, rx=s*(.4+.07*c)*(1+.035*Math.sin(t*.9+n)), ry=s*(.31+.06*a)*(1+.035*Math.cos(t*.7+n)), rot=c*Math.PI;
      ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot,0,TAU);
      if(vif){const f=(n*.37)%1<.6?FL[1]:FL[2]; ctx.shadowColor=f; ctx.shadowBlur=7; ctx.globalAlpha=.3; ctx.fillStyle=f; ctx.fill(); ctx.globalAlpha=.9; ctx.strokeStyle=f; ctx.lineWidth=1.3; ctx.stroke(); ctx.shadowBlur=0;}
      else{ctx.globalAlpha=.3; ctx.strokeStyle=COL.wall; ctx.lineWidth=1; ctx.stroke();}
      ctx.beginPath(); ctx.arc(x+rx*.14*Math.cos(rot),y+rx*.14*Math.sin(rot),s*.105,0,TAU);
      if(vif){ctx.globalAlpha=1; ctx.fillStyle=FL[0]; ctx.shadowColor=FL[0]; ctx.shadowBlur=9; ctx.fill(); ctx.shadowBlur=0;}
      else{ctx.globalAlpha=.28; ctx.fillStyle=COL.wall; ctx.fill();}}};
    ctx.save(); ctx.beginPath(); ctx.rect(0,y0,w,ch); ctx.clip(); fond(); cellules(false); ctx.restore();
    // dans le champ : fond noir, comme à l'oculaire, et les cellules redessinées en fluorescence
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.clip();
    ctx.globalAlpha=1; ctx.fillStyle="#070c16"; ctx.fillRect(cx-R,cy-R,2*R,2*R);
    ctx.beginPath(); ctx.rect(0,y0,w,ch); ctx.clip(); cellules(true); ctx.restore();
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.6; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(0,y0);ctx.lineTo(w,y0);ctx.moveTo(0,y0+ch);ctx.lineTo(w,y0+ch); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.clip();                  // dans le champ noir, les parois du canal restent visibles, en clair
    ctx.strokeStyle="#c9d3e6"; ctx.globalAlpha=.55; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(0,y0);ctx.lineTo(w,y0);ctx.moveTo(0,y0+ch);ctx.lineTo(w,y0+ch); ctx.stroke(); ctx.restore();
    ctx.strokeStyle=COL.wall; ctx.lineWidth=1.5;
    ctx.globalAlpha=.9; ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.stroke();        // le bord du champ
    ctx.globalAlpha=1;
  },
  /* Impression 3D par dépôt de fil : la buse dépose la pièce couche par couche sur le plateau. */
  print3d(ctx,w,h,t){
    const cx=w/2, base=h*.8, L=34, T=10, k=(t%T)/T, fin=1-Math.max(0,(k-.94)/.06), done=Math.min(L,k/.84*L), lh=Math.min(h*.016,6), R=Math.min(w,h)*.26;
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.4; ctx.lineWidth=1.2; ctx.beginPath(); ctx.ellipse(cx,base+10,R*1.5,R*.42,0,0,TAU); ctx.stroke(); ctx.globalAlpha=1;
    const ray=z=>R*(.62+.28*Math.sin(z*3.2+.4));
    for(let i=0;i<Math.floor(done);i++){const z=i/L, r=ray(z), y=base-i*lh;
      ctx.strokeStyle=COL.a; ctx.globalAlpha=(.35+.6*z)*fin; ctx.lineWidth=lh*.9;
      ctx.beginPath(); ctx.ellipse(cx,y,r,r*.3,0,0,Math.PI); ctx.stroke();}
    ctx.globalAlpha=1;
    if(done<L){const i=Math.floor(done), r=ray(i/L), y=base-i*lh, a=(done-i)*Math.PI;
      const nx=cx+Math.cos(a)*r, ny=y+Math.sin(a)*r*.3;
      ctx.strokeStyle=COL.b; ctx.lineWidth=lh*.9; glow(ctx,COL.b,12); ctx.beginPath(); ctx.ellipse(cx,y,r,r*.3,0,0,a); ctx.stroke(); ctx.shadowBlur=0;
      ctx.fillStyle=COL.fg; ctx.beginPath(); ctx.moveTo(nx,ny-4); ctx.lineTo(nx-9,ny-22); ctx.lineTo(nx+9,ny-22); ctx.fill(); ctx.fillRect(nx-22,ny-30,44,8);}
  },
  /* Collage au plasma, vu en coupe le long du canal. Le bloc de PDMS (canal moulé sur une face, deux puits d'accès) et la lame
     de verre passent face vers le haut dans le plasma d'oxygène : leurs surfaces se couvrent de groupes réactifs (les petits
     traits). Le bloc est retourné et posé sur la lame ; le collage part du centre et gagne les bords. Deux tubes sont ensuite
     enfoncés dans les puits : le liquide descend par l'un, parcourt le canal et remonte par l'autre. Cycle de 12 s. */
  plasma(ctx,w,h,t){
    const T=12,s=(t%T)/T,u=Math.min(w/9.4,h/4.4),yb=h/2+u*1.19;
    const gw=u*3.4,gt=u*.24,bw=u*3,bh=u*1.05,cd=bh*.26,hx=bw*.3,hw=u*.14,cx2=hx+hw/2,tw=hw*.6,gx0=w/2-u*1.95,px0=w/2+u*2.15;
    const cham=PH(s,0,.04)*(1-PH(s,.3,.36)), pl=PH(s,.03,.1)*(1-PH(s,.27,.33)), act=PH(s,.08,.27)*(1-PH(s,.53,.61)), f=PH(s,.36,.52),
          front=PH(s,.52,.585), eclat=front*(1-PH(s,.585,.67)), dx=(w/2-gx0)*PH(s,.58,.67), tube=PH(s,.64,.7), fl=PH(s,.7,.83), flux=PH(s,.83,.86);
    const X0=w/2-u*4.3,X1=w/2+u*4.3,Y0=yb-u*2.7,y1=-bh/2,y2=y1+cd,y3=bh/2,H=y3-y2;
    ctx.lineJoin="round"; ctx.lineCap="butt";
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.3; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(X0,yb); ctx.lineTo(X1,yb); ctx.stroke();
    if(cham>0){ // l'enceinte et son électrode, qui s'illumine avec le plasma
      ctx.globalAlpha=.5*cham; ctx.lineWidth=1.3; ctx.beginPath(); ctx.roundRect(X0,Y0,X1-X0,yb+u*.32-Y0,u*.3); ctx.stroke();
      ctx.globalAlpha=.4*cham; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(X0+u*.45,Y0+u*.3); ctx.lineTo(X1-u*.45,Y0+u*.3); ctx.stroke();
      if(pl>0){ctx.strokeStyle=COL.uv; ctx.globalAlpha=.8*pl; glow(ctx,COL.uv,12); ctx.stroke(); ctx.shadowBlur=0;}}
    // les groupes réactifs : de petits traits dressés sur la surface activée, qui apparaissent un à un
    const groupes=(xa,xb,y,sens,n0)=>{const n=Math.max(2,Math.round((xb-xa)/(u*.12))); ctx.beginPath();
      for(let i=0;i<=n;i++){if(act<.08+RND(n0+i)*.85)continue; const x=xa+(xb-xa)*i/n; ctx.moveTo(x,y); ctx.lineTo(x,y+sens*u*.08);} ctx.stroke();};
    const active=(xa,xb,y,sens,n0)=>{ctx.strokeStyle=COL.uv; ctx.globalAlpha=.9*act; ctx.lineWidth=1.8; glow(ctx,COL.uv,10);
      ctx.beginPath(); ctx.moveTo(xa,y); ctx.lineTo(xb,y); ctx.stroke(); ctx.shadowBlur=0; ctx.lineWidth=1.2; ctx.globalAlpha=act; groupes(xa,xb,y,sens,n0);};
    // la lame de verre
    const gx=gx0+dx;
    ctx.fillStyle=COL.a; ctx.globalAlpha=.16; ctx.fillRect(gx-gw/2,yb-gt,gw,gt);
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.85; ctx.lineWidth=1.3; ctx.strokeRect(gx-gw/2,yb-gt,gw,gt);
    if(act>0)active(gx-gw/2,gx+gw/2,yb-gt,-1,0);
    // le bloc de PDMS, retourné en arc de cercle. Repère du bloc : y1 la face collée, y2 le plafond du canal, y3 la face libre
    const bx=px0+(gx0-px0)*f+dx, by=(yb-bh/2)-gt*f-Math.sin(Math.PI*f)*u, rc=u*.08;
    ctx.save(); ctx.translate(bx,by); ctx.rotate(-Math.PI*f);
    ctx.beginPath(); ctx.moveTo(-bw/2,y1); ctx.lineTo(-cx2,y1); ctx.lineTo(-cx2,y2); ctx.lineTo(cx2,y2); ctx.lineTo(cx2,y1); ctx.lineTo(bw/2,y1);
    ctx.lineTo(bw/2,y3-rc); ctx.quadraticCurveTo(bw/2,y3,bw/2-rc,y3); ctx.lineTo(-bw/2+rc,y3); ctx.quadraticCurveTo(-bw/2,y3,-bw/2,y3-rc); ctx.closePath();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.16; ctx.fill(); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.85; ctx.lineWidth=1.3; ctx.stroke();
    for(const k of[-1,1]){const x=k*hx-hw/2;   // les puits : on voit au travers le fond du bloc, plus clair
      ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=1; ctx.fillStyle="#000"; ctx.fillRect(x,y2-1,hw,H+3); ctx.globalCompositeOperation="source-over";
      ctx.fillStyle=COL.wall; ctx.globalAlpha=.1; ctx.fillRect(x,y2,hw,H);
      ctx.strokeStyle=COL.wall; ctx.globalAlpha=.38; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x,y2); ctx.lineTo(x,y3); ctx.moveTo(x+hw,y2); ctx.lineTo(x+hw,y3); ctx.stroke();}
    if(tube>0){ // les tubes et le liquide. Après le retournement, +y pointe vers le haut de l'écran et +x vers la gauche
      const bout=y3-H*.32, haut=y3+u*3.2, glisse=(1-tube)*u*.7, A=bout-y2, B=2*hx+hw, C=haut-y2, d=fl*(A+B+C);
      const da=Math.min(A,d), db=Math.max(0,Math.min(B,d-A)), dc=Math.max(0,d-A-B), xr=hx+hw/2;
      ctx.fillStyle=COL.drop; ctx.globalAlpha=.88*tube;
      ctx.fillRect(hx-tw/2,bout+glisse,tw,haut-bout);                                          // le tube d'entrée, plein
      if(da>0)ctx.fillRect(hx-hw/2,bout-da,hw,da);                                             // le puits d'entrée
      if(db>0){const r=Math.min(cd/2,db); ctx.beginPath(); ctx.roundRect(xr-db,y1,db,cd,db<B?[r,0,0,r]:0); ctx.fill();}   // le canal, front arrondi
      if(dc>0){ctx.fillRect(-hx-hw/2,y2,hw,Math.min(dc,A)); if(dc>A)ctx.fillRect(-hx-tw/2,bout,tw,dc-A);}                 // le puits puis le tube de sortie
      if(flux>0){ctx.fillStyle=COL.fg; ctx.globalAlpha=.8*flux;   // une fois plein, l'écoulement continue : des traceurs le montrent
        for(let i=0;i<7;i++){const q=(t*.32+i/7)%1; ctx.beginPath(); ctx.arc(xr-hw/2-q*(B-hw),y1+cd*(.5+(RND(i+2)-.5)*.5),Math.max(1.1,cd*.09),0,TAU); ctx.fill();}}
      ctx.strokeStyle=COL.wall; ctx.globalAlpha=.8*tube; ctx.lineWidth=1.1;
      for(const k of[-1,1]){ctx.beginPath(); ctx.moveTo(k*hx-tw/2,haut); ctx.lineTo(k*hx-tw/2,bout+glisse); ctx.lineTo(k*hx+tw/2,bout+glisse); ctx.lineTo(k*hx+tw/2,haut); ctx.stroke();}}
    if(act>0){active(-bw/2,-cx2,y1,-1,60); active(cx2,bw/2,y1,-1,90);}
    if(eclat>0){const e=front*bw/2; if(e>cx2){ctx.strokeStyle=COL.b; ctx.lineWidth=2.6; ctx.globalAlpha=eclat; glow(ctx,COL.b,16);   // le front de collage
      ctx.beginPath(); ctx.moveTo(-e,y1); ctx.lineTo(-cx2,y1); ctx.moveTo(cx2,y1); ctx.lineTo(e,y1); ctx.stroke(); ctx.shadowBlur=0;}}
    ctx.restore();
    if(pl>0){ // le plasma, par-dessus : une lueur qui vacille, plus dense au centre, et quelques espèces qui dérivent
      const rxp=(X1-X0)*.52, ryp=(yb-Y0)*.62, vac=.9+.07*Math.sin(t*13)+.05*Math.sin(t*31.7);
      ctx.save(); ctx.beginPath(); ctx.roundRect(X0+1,Y0+1,X1-X0-2,yb+u*.32-Y0-2,u*.3); ctx.clip();
      ctx.translate(w/2,(Y0+yb)/2); ctx.scale(1,ryp/rxp);
      const g=ctx.createRadialGradient(0,0,0,0,0,rxp); g.addColorStop(0,teinte(COL.uv,.36)); g.addColorStop(.55,teinte(COL.uv,.2)); g.addColorStop(1,teinte(COL.uv,.04));
      ctx.fillStyle=g; ctx.globalAlpha=pl*vac; ctx.fillRect(-rxp,-rxp,2*rxp,2*rxp); ctx.restore();
      ctx.fillStyle=COL.uv; glow(ctx,COL.uv,8);
      for(let i=0;i<46;i++){const r1=RND(i),r2=RND(i+40.5),r3=RND(i+81.3);
        const x=X0+u*.3+r1*(X1-X0-u*.6)+Math.sin(t*1.7+i)*u*.14, y=Y0+u*.45+((r2+t*(.04+.07*r3))%1)*(yb-Y0-u*.6);
        ctx.globalAlpha=pl*(.3+.6*r3)*(.55+.45*Math.sin(t*7+i*1.7)); ctx.beginPath(); ctx.arc(x,y,1+r3,0,TAU); ctx.fill();}
      ctx.shadowBlur=0;}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.03)*(1-PH(s,.96,1)));
  },
  /* Évaporation sous vide, vue en coupe. Le creuset chauffe l'or jusqu'à l'évaporer ; le cache s'ouvre, les atomes filent
     en ligne droite et se condensent sous la lame de verre, tenue face en bas : la couche s'épaissit, puis le cache se referme. */
  depot(ctx,w,h,t){
    const T=11,s=(t%T)/T,u=Math.min(w/8,h/5),cx=w/2,yb=h/2+u*2.05,top=h/2-u*2.15;
    const chauffe=PH(s,0,.14)*(1-PH(s,.86,.97)), ouvert=PH(s,.16,.22)*(1-PH(s,.8,.86)), ep=PH(s,.2,.84), vu=1-PH(s,.94,1);
    const sw=u*3,gt=u*.2,ys=top+u*.95,th=ep*u*.13, yc=yb-u*.62;
    // l'enceinte : platine et cloche
    ctx.lineJoin="round"; ctx.strokeStyle=COL.wall; ctx.globalAlpha=.55; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.roundRect(cx-u*3.1,top,u*6.2,yb-top,[u*1.1,u*1.1,0,0]); ctx.stroke();
    ctx.globalAlpha=.8; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-u*3.5,yb); ctx.lineTo(cx+u*3.5,yb); ctx.stroke();
    ctx.globalAlpha=.16; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-u*2.8,yb-u*.6); ctx.lineTo(cx-u*2.8,top+u*1.3); ctx.quadraticCurveTo(cx-u*2.8,top+u*.32,cx-u*1.85,top+u*.3); ctx.stroke();   // un reflet sur la cloche
    // le porte-substrat et la lame, face en bas
    ctx.lineWidth=1.4; ctx.globalAlpha=.55; ctx.beginPath(); ctx.moveTo(cx,top); ctx.lineTo(cx,ys-u*.12); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.35; ctx.fillRect(cx-sw*.56,ys-u*.12,sw*1.12,u*.12);
    ctx.fillStyle=COL.a; ctx.globalAlpha=.16; ctx.fillRect(cx-sw/2,ys,sw,gt);
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.85; ctx.lineWidth=1.2; ctx.strokeRect(cx-sw/2,ys,sw,gt);
    if(th>.3){ctx.fillStyle=COL.brass; ctx.globalAlpha=(.35+.6*ep)*vu; ctx.fillRect(cx-sw/2,ys+gt,sw,th);}
    // le cône de vapeur et les atomes, émis seulement cache ouvert
    if(ouvert>0){const g=ctx.createLinearGradient(0,yc,0,ys+gt); g.addColorStop(0,teinte(COL.brass,.2)); g.addColorStop(1,teinte(COL.brass,0));
      ctx.fillStyle=g; ctx.globalAlpha=ouvert; ctx.beginPath(); ctx.moveTo(cx-u*.3,yc); ctx.lineTo(cx-sw*.55,ys+gt); ctx.lineTo(cx+sw*.55,ys+gt); ctx.lineTo(cx+u*.3,yc); ctx.fill();}
    ctx.strokeStyle=COL.brass; ctx.lineWidth=1.5; ctx.lineCap="round";   // chaque atome : un court trait, dans le sens du vol
    for(let i=0;i<110;i++){const pa=1.05,q=((t/pa)+RND(i+7))%1, se=s-q*pa/T; if(se<.22||se>.8)continue;
      const x0=cx+(RND(i*1.3)-.5)*u*.5, x1=cx+(RND(i*3.1)-.5)*sw*1.05, y1=ys+gt+th, qb=Math.max(0,q-5/Math.hypot(x1-x0,y1-yc));
      ctx.globalAlpha=.9*Math.min(1,q*6); ctx.beginPath(); ctx.moveTo(x0+(x1-x0)*qb,yc+(y1-yc)*qb); ctx.lineTo(x0+(x1-x0)*q,yc+(y1-yc)*q); ctx.stroke();}
    ctx.lineCap="butt";
    // le creuset : deux électrodes, une nacelle, l'or fondu qui rougeoit
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.6; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-u*.75,yb); ctx.lineTo(cx-u*.75,yc+u*.1); ctx.lineTo(cx-u*.55,yc+u*.1); ctx.moveTo(cx+u*.75,yb); ctx.lineTo(cx+u*.75,yc+u*.1); ctx.lineTo(cx+u*.55,yc+u*.1); ctx.stroke();
    ctx.lineWidth=1.4; ctx.globalAlpha=.85; ctx.beginPath(); ctx.moveTo(cx-u*.58,yc-u*.04); ctx.lineTo(cx-u*.36,yc+u*.2); ctx.lineTo(cx+u*.36,yc+u*.2); ctx.lineTo(cx+u*.58,yc-u*.04); ctx.stroke();
    ctx.fillStyle=COL.brass; ctx.globalAlpha=.45+.55*chauffe; glow(ctx,COL.brass,22*chauffe);
    ctx.beginPath(); ctx.ellipse(cx,yc+u*.05,u*.42,u*.1,0,0,TAU); ctx.fill(); ctx.shadowBlur=0;
    ctx.fillStyle="#fff"; ctx.globalAlpha=.55*chauffe; ctx.beginPath(); ctx.ellipse(cx,yc+u*.05,u*.2,u*.04,0,0,TAU); ctx.fill();   // le cœur du bain, chauffé à blanc
    // le cache : une plaque qui coulisse au-dessus du creuset
    const cxs=cx+ouvert*u*2.05, cys=yc-u*.55;
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.85; ctx.lineWidth=3; ctx.lineCap="round";
    ctx.beginPath(); ctx.moveTo(cxs-u*.95,cys); ctx.lineTo(cxs+u*.95,cys); ctx.stroke();
    ctx.lineWidth=1.4; ctx.globalAlpha=.6; ctx.beginPath(); ctx.moveTo(cxs+u*.95,cys); ctx.lineTo(cxs+u*.95,yb); ctx.stroke(); ctx.lineCap="butt";
    ctx.globalAlpha=1;
  },
  /* Pulvérisation cathodique magnétron, vue en coupe. Derrière la cible, trois aimants : leurs lignes de champ (en pointillé)
     piègent les électrons, et le plasma d'argon brille en deux lobes sous ces arches. Les ions frappent la cible, qui se creuse
     en sillons à cet endroit, et les atomes arrachés traversent l'enceinte jusqu'au substrat, sur son plateau tournant. */
  pulverisation(ctx,w,h,t){
    const T=10,s=(t%T)/T,u=Math.min(w/7.4,h/5.3),cx=w/2,yT=h/2-u*1.4,yS=h/2+u*1.75,on=PH(s,0,.08)*(1-PH(s,.88,.94)),ep=PH(s,.06,.9),vu=1-PH(s,.94,1);
    const tw=u*3.5,tt=u*.3,ma=u*1.3,rx=ma/2,gt=u*.18,sw=u*3.6,th=ep*u*.12*vu,cr=u*.11*ep*vu,yF=yT+tt;
    ctx.lineJoin="round";
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.28; ctx.lineWidth=1.2; ctx.beginPath(); ctx.roundRect(cx-u*2.95,yT-u*.95,u*5.9,yS+u*.72-(yT-u*.95),u*.3); ctx.stroke();   // l'enceinte
    // les aimants (polarités alternées) et leur culasse
    ctx.globalAlpha=.5; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(cx-ma-u*.21,yT-u*.6); ctx.lineTo(cx+ma+u*.21,yT-u*.6); ctx.stroke();
    for(const k of[-1,0,1]){ctx.fillStyle=COL.wall; ctx.globalAlpha=k?.14:.42; ctx.fillRect(cx+k*ma-u*.21,yT-u*.56,u*.42,u*.5);
      ctx.globalAlpha=.6; ctx.lineWidth=1.2; ctx.strokeRect(cx+k*ma-u*.21,yT-u*.56,u*.42,u*.5);}
    // les lignes de champ, en arches sous la cible
    ctx.setLineDash([3,4]); ctx.globalAlpha=.3; ctx.lineWidth=1;
    for(const k of[-1,1])for(const [a,b] of[[.62,.24],[1,.52]]){ctx.beginPath(); ctx.ellipse(cx+k*rx,yT-u*.06,rx*a,tt+u*.06+u*b,0,0,Math.PI); ctx.stroke();}
    ctx.setLineDash([]);
    // la cible et ses deux sillons d'érosion
    ctx.beginPath(); ctx.moveTo(cx-tw/2,yT);
    for(let i=0;i<=70;i++){const x=-tw/2+tw*i/70; ctx.lineTo(cx+x,yF-cr*Math.exp(-Math.pow((Math.abs(x)-rx)/(u*.26),2)));}
    ctx.lineTo(cx+tw/2,yT); ctx.closePath(); ctx.fillStyle=COL.a; ctx.globalAlpha=.3; ctx.fill(); ctx.strokeStyle=COL.a; ctx.globalAlpha=.9; ctx.lineWidth=1.3; ctx.stroke();
    if(on>0){
      for(const k of[-1,1]){ // le plasma : deux lobes qui vacillent
        const rl=u*.62, vac=.85+.1*Math.sin(t*11+k)+.05*Math.sin(t*29.3+k*2);
        ctx.save(); ctx.translate(cx+k*rx,yF+u*.27); ctx.scale(1,.42);
        const g=ctx.createRadialGradient(0,0,0,0,0,rl); g.addColorStop(0,teinte(COL.uv,.75)); g.addColorStop(.5,teinte(COL.uv,.38)); g.addColorStop(1,teinte(COL.uv,0));
        ctx.fillStyle=g; ctx.globalAlpha=on*vac; glow(ctx,COL.uv,20); ctx.beginPath(); ctx.arc(0,0,rl,0,TAU); ctx.fill(); ctx.shadowBlur=0; ctx.restore();}
      ctx.fillStyle=COL.fg;   // les ions d'argon, accélérés vers la cible
      for(let i=0;i<24;i++){const q=((t/.45)+RND(i+3))%1, k=i%2?1:-1, x=cx+k*rx+(RND(i*2.7)-.5)*u*.75;
        ctx.globalAlpha=on*.8*Math.min(1,q*4); ctx.beginPath(); ctx.arc(x,yF+u*.55-q*q*u*.55,1.1,0,TAU); ctx.fill();}
      ctx.fillStyle=COL.a;    // les atomes arrachés, jusqu'au substrat
      for(let i=0;i<80;i++){const q=((t/1.3)+RND(i+11))%1, k=i%2?1:-1, x0=cx+k*rx+(RND(i*1.9)-.5)*u*.4, x1=cx+(RND(i*3.7)-.5)*sw*1.12, y1=yS-(Math.abs(x1-cx)<sw/2?gt+th:0);
        ctx.globalAlpha=on*.9; ctx.beginPath(); ctx.arc(x0+(x1-x0)*q,yF+(y1-yF)*q,1.3,0,TAU); ctx.fill();}}
    // le substrat sur son plateau tournant, et la couche qui s'y forme
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.55; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(cx,yS+u*.14); ctx.lineTo(cx,yS+u*.72); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.35; ctx.fillRect(cx-sw*.58,yS,sw*1.16,u*.14);
    ctx.globalAlpha=.65; const rot=(t*.9)%1; for(let i=0;i<4;i++){const a=(rot+i/4)*TAU; if(Math.sin(a)>0)ctx.fillRect(cx+Math.cos(a)*sw*.56-1.5,yS+u*.035,3,u*.07);}
    ctx.fillStyle=COL.a; ctx.globalAlpha=.16; ctx.fillRect(cx-sw/2,yS-gt,sw,gt);
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.85; ctx.lineWidth=1.2; ctx.strokeRect(cx-sw/2,yS-gt,sw,gt);
    if(th>.3){ctx.fillStyle=COL.a; ctx.globalAlpha=.45+.5*ep; ctx.fillRect(cx-sw/2,yS-gt-th,sw,th);}
    ctx.globalAlpha=1;
  },
  /* Lift-off, vu en coupe. La résine porte le négatif du motif, ses flancs en surplomb ; le métal se dépose partout à la
     verticale, puis le solvant dissout la résine et emporte le métal qui la couvrait : seul reste le motif, sur la lame. */
  liftoff(ctx,w,h,t){
    const T=12,s=(t%T)/T,u=Math.min(w/7.6,h/4.2),cx=w/2,yb=h/2+u*1.05,gw=u*6.4,gt=u*.42,x0=cx-gw/2,rh=u*.55,uc=u*.09;
    const dep=PH(s,.1,.4), pluie=PH(s,.1,.13)*(1-PH(s,.37,.4)), monte=PH(s,.44,.52), vide=PH(s,.8,.88), dis=PH(s,.5,.76), mt=u*.15*dep;
    const blocs=[[.05,.2],[.33,.47],[.6,.72],[.84,.96]], bord=x=>x0+x*gw;
    // la lame de verre
    ctx.lineJoin="round"; ctx.fillStyle=COL.a; ctx.globalAlpha=.16; ctx.fillRect(x0,yb,gw,gt);
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.85; ctx.lineWidth=1.3; ctx.strokeRect(x0,yb,gw,gt);
    // le métal resté sur le verre, entre les bords hauts de la résine (le surplomb fait de l'ombre au pied des flancs)
    if(mt>.3){ctx.fillStyle=COL.brass; ctx.globalAlpha=.9; const lim=[0].concat(...blocs).concat([1]);
      for(let i=0;i<lim.length;i+=2)ctx.fillRect(bord(lim[i]),yb-mt,bord(lim[i+1])-bord(lim[i]),mt);}
    // la résine, qui se dissout, et le métal qu'elle portait, qui s'en va
    for(let i=0;i<blocs.length;i++){const [a,b]=blocs[i], r=1-dis, hh=rh*(1-.55*dis), ins=dis*u*.18;
      if(r>0){ctx.beginPath(); poly(ctx,[[bord(a)+uc+ins,yb],[bord(b)-uc-ins,yb],[bord(b)-ins*.6,yb-hh],[bord(a)+ins*.6,yb-hh]]);
        ctx.fillStyle=COL.uv; ctx.globalAlpha=.25*r; ctx.fill(); ctx.strokeStyle=COL.uv; ctx.globalAlpha=.85*r; ctx.lineWidth=1.2; ctx.stroke();}
      if(mt>.3){const q=PH(dis,.15,1), al=1-PH(dis,.4,.85); if(al<=0)continue;
        ctx.save(); ctx.translate((bord(a)+bord(b))/2+(RND(i)-.5)*u*.9*q, yb-rh-mt/2-q*u*.75); ctx.rotate((RND(i+5)-.5)*.9*q);
        ctx.fillStyle=COL.brass; ctx.globalAlpha=.9*al; ctx.fillRect(-(bord(b)-bord(a))/2,-mt/2,bord(b)-bord(a),mt); ctx.restore();}}
    // le dépôt, à la verticale
    if(pluie>0){ctx.fillStyle=COL.brass;
      for(let i=0;i<60;i++){const x=x0+RND(i)*gw, f=blocs.some(([a,b])=>x>=bord(a)&&x<=bord(b))?rh:0, q=((t*1.7)+RND(i+3))%1, ytop=yb-rh-u*1.9;
        const y=ytop+q*(yb-f-ytop); ctx.globalAlpha=.8*pluie; ctx.beginPath(); ctx.arc(x,y,1.2,0,TAU); ctx.fill();}}
    // le bain de solvant, qui monte puis se vide
    const niv=u*1.5*monte*(1-vide);
    if(niv>.5){ctx.fillStyle=COL.b; ctx.globalAlpha=.1; ctx.fillRect(x0-u*.2,yb-niv,gw+u*.4,niv);
      ctx.strokeStyle=COL.b; ctx.globalAlpha=.45; ctx.lineWidth=1.2; ctx.beginPath();
      for(let i=0;i<=40;i++){const x=x0-u*.2+(gw+u*.4)*i/40; ctx[i?"lineTo":"moveTo"](x,yb-niv+Math.sin(i*.7+t*3)*1.2);} ctx.stroke();}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.05)*(1-PH(s,.95,1)));
  },
  /* Découpe laser, vue de dessus : le faisceau perce les deux trous d'accès, puis détoure la pièce dans la plaque d'acrylique,
     avec un filet de fumée au point de coupe. La pièce tombe ensuite dans le nid d'abeille du plateau. */
  laser(ctx,w,h,t){
    const T=10,s=(t%T)/T,sw=Math.min(w*.84,h*1.9),sh=Math.min(h*.72,sw*.52),X=(w-sw)/2,Y=(h-sh)/2,cx=w/2,cy=h/2;
    const pw=sw*.6,ph=sh*.56,r=ph*.24,hr=ph*.1;
    const cercle=(x,y,rr)=>{const p=[];for(let i=0;i<=40;i++){const a=-Math.PI/2+TAU*i/40;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}return p;};
    const contour=[[cx,cy-ph/2]], coin=(x,y,a0)=>{for(let i=0;i<=10;i++){const a=a0+Math.PI/2*i/10;contour.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}};
    coin(cx+pw/2-r,cy-ph/2+r,-Math.PI/2); coin(cx+pw/2-r,cy+ph/2-r,0); coin(cx-pw/2+r,cy+ph/2-r,Math.PI/2); coin(cx-pw/2+r,cy-ph/2+r,Math.PI); contour.push([cx,cy-ph/2]);
    const formes=[cercle(cx-pw*.3,cy,hr),cercle(cx+pw*.3,cy,hr),contour], tr=formes.map(chemin), Lt=tr.reduce((a,c)=>a+c.L,0);
    const d=Math.min(1,s/.8)*Lt, chute=PH(s,.84,.9), tombe=()=>{ctx.translate(cx+chute*sw*.005,cy+chute*sw*.01); ctx.scale(1-.06*chute,1-.06*chute); ctx.translate(-cx,-cy);};
    ctx.fillStyle=COL.a; ctx.globalAlpha=.1; ctx.fillRect(X,Y,sw,sh);
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.6; ctx.lineWidth=1.3; ctx.strokeRect(X,Y,sw,sh);
    if(chute>0){ // la pièce descend : dans l'ouverture, le nid d'abeille du plateau
      ctx.save(); ctx.beginPath(); poly(ctx,contour); ctx.clip();
      ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=1; ctx.fillRect(X,Y,sw,sh); ctx.globalCompositeOperation="source-over";
      const e=Math.max(5,sh*.05); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.3*chute; ctx.lineWidth=1; ctx.beginPath();
      for(let j=0;j*e*1.5<sh+e;j++)for(let i=0;i*e*1.73<sw+e;i++){const hx=X+i*e*1.73+(j%2)*e*.87, hy=Y+j*e*1.5;
        for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3; ctx[k?"lineTo":"moveTo"](hx+Math.cos(a)*e*.95,hy+Math.sin(a)*e*.95);} ctx.closePath();}
      ctx.stroke(); ctx.restore();
      ctx.save(); tombe(); ctx.beginPath(); formes.forEach(f=>poly(ctx,f)); ctx.fillStyle=COL.a; ctx.globalAlpha=.2; ctx.fill("evenodd"); ctx.restore();}
    // les traits de coupe
    ctx.lineCap="round"; ctx.lineJoin="round"; ctx.strokeStyle=COL.fg; ctx.lineWidth=1.6; ctx.globalAlpha=.7;
    let acc=0; for(const c of tr){if(d<=acc)break; c.trace(ctx,d-acc); acc+=c.L;}
    if(chute>0){ctx.save(); tombe(); ctx.globalAlpha=.55*chute; tr.forEach(c=>c.trace(ctx,c.L)); ctx.restore();}
    if(d<Lt){ // le point de coupe et sa fumée
      let p, a0=0; for(const c of tr){if(d<=a0+c.L){p=c.at(d-a0);break;} a0+=c.L;}
      ctx.fillStyle=COL.muted;
      for(let i=0;i<9;i++){const a=((t*1.4+i/9)%1); ctx.globalAlpha=.22*(1-a); ctx.beginPath(); ctx.arc(p[0]+a*sh*.08+Math.sin(i*2.1+t)*3,p[1]-a*sh*.22,2+a*sh*.06,0,TAU); ctx.fill();}
      ctx.globalAlpha=1; ctx.fillStyle=COL.fg; glow(ctx,COL.brass,18); ctx.beginPath(); ctx.arc(p[0],p[1],2.6,0,TAU); ctx.fill(); ctx.shadowBlur=0;
      ctx.strokeStyle=COL.brass; ctx.globalAlpha=.8; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(p[0],p[1],5.5+Math.sin(t*30),0,TAU); ctx.stroke();}
    ctx.globalAlpha=1; ctx.lineCap="butt";
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.95,1)));
  },
  /* Plotter de découpe, vu de dessus, comme la machine travaille vraiment : le chariot ne se déplace que le long de sa
     barre, et c'est le film adhésif qui avance et recule dessous, entraîné par deux galets. La lame trace ainsi le contour
     d'une jonction en T et d'un canal droit ; puis le film s'arrête et on retire l'intérieur des contours : le pochoir est prêt. */
  plotter(ctx,w,h,t){
    const T=11,s=(t%T)/T,fw=Math.min(w*.66,h*1.5),X=(w-fw)/2,cx=w/2,barY=h*.3,u=Math.min(w,h),c=u*.045,L=fw*.36,bx=cx-fw*.07,Hb=u*.2,yA=-u*.02,yB=u*.2;
    // le motif, dans le repère du film (y = 0 au milieu du motif)
    const f1=[[cx-L,yA-c],[bx-c,yA-c],[bx-c,yA-c-Hb],[bx+c,yA-c-Hb],[bx+c,yA-c],[cx+L,yA-c],[cx+L,yA+c],[cx-L,yA+c],[cx-L,yA-c]];
    const f2=[[cx-L,yB-c*.6],[cx+L,yB-c*.6],[cx+L,yB+c*.6],[cx-L,yB+c*.6],[cx-L,yB-c*.6]];
    const tr=[f1,f2].map(chemin), Lt=tr[0].L+tr[1].L, coupe=Math.min(1,s/.68), d=coupe*Lt, retour=PH(s,.68,.75), pele=PH(s,.78,.92);
    let p=tr[1].at(tr[1].L), a0=0; if(d<Lt)for(const k of tr){if(d<=a0+k.L){p=k.at(d-a0);break;} a0+=k.L;}
    const dec=(barY-p[1])*(1-retour)+(barY+u*.34)*retour, chx=p[0]*(1-retour)+(X-u*.06)*retour;   // le film glisse pour amener le point de coupe sous la barre
    // le film : une bande qui traverse le cadre, avec des repères de bord qui défilent avec elle
    ctx.fillStyle=COL.b; ctx.globalAlpha=.18; ctx.fillRect(X,0,fw,h);
    ctx.strokeStyle=COL.b; ctx.globalAlpha=.55; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(X,0); ctx.lineTo(X,h); ctx.moveTo(X+fw,0); ctx.lineTo(X+fw,h); ctx.stroke();
    ctx.globalAlpha=.4; ctx.lineWidth=1; ctx.beginPath(); const pas=u*.11;
    for(let y=((dec%pas)+pas)%pas-pas;y<h+pas;y+=pas){ctx.moveTo(X+3,y); ctx.lineTo(X+u*.035,y); ctx.moveTo(X+fw-3,y); ctx.lineTo(X+fw-u*.035,y);} ctx.stroke();
    ctx.save(); ctx.translate(0,dec);
    if(pele>0){ // l'échenillage : l'intérieur des contours s'efface du film, et les morceaux retirés s'éloignent
      ctx.save(); ctx.beginPath(); poly(ctx,f1); poly(ctx,f2); ctx.clip(); ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=pele; ctx.fillRect(X,-h,fw,3*h); ctx.restore();
      ctx.save(); ctx.translate(fw*.06*pele,-u*.3*pele); ctx.rotate(-.06*pele); ctx.beginPath(); poly(ctx,f1); poly(ctx,f2); ctx.fillStyle=COL.b; ctx.globalAlpha=.34*(1-pele); ctx.fill(); ctx.restore();}
    ctx.strokeStyle=COL.fg; ctx.globalAlpha=.8; ctx.lineWidth=1.1; ctx.lineJoin="round";   // les traits de coupe
    let acc=0; for(const k of tr){if(d<=acc)break; k.trace(ctx,d-acc); acc+=k.L;}
    ctx.restore();
    // la barre, ses deux galets et le chariot porte-lame
    const bh=Math.max(7,u*.045);
    ctx.fillStyle=COL.bg; ctx.globalAlpha=.55; ctx.fillRect(0,barY-bh/2,w,bh);
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.7; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,barY-bh/2); ctx.lineTo(w,barY-bh/2); ctx.moveTo(0,barY+bh/2); ctx.lineTo(w,barY+bh/2); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.75; for(const k of[.07,.93]){ctx.beginPath(); ctx.roundRect(X+fw*k-u*.035,barY-bh*.95,u*.07,bh*1.9,3); ctx.fill();}
    const cw=Math.max(16,u*.1), chh=Math.max(20,u*.13);
    ctx.fillStyle=COL.bg; ctx.globalAlpha=1; ctx.beginPath(); ctx.roundRect(chx-cw/2,barY-chh/2,cw,chh,4); ctx.fill();
    ctx.strokeStyle=COL.fg; ctx.globalAlpha=.9; ctx.lineWidth=1.4; ctx.stroke();
    ctx.fillStyle=COL.fg; ctx.globalAlpha=d<Lt?1:.4; ctx.beginPath(); ctx.arc(chx,barY,Math.max(1.8,u*.012),0,TAU); ctx.fill();   // la lame
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.95,1)));
  },
  /* Enduction à la tournette : une flaque de résine tombe au centre de la plaque, puis la rotation l'étale en un film mince
     et régulier ; l'excès est projeté hors du bord, dans la cuve. */
  tournette(ctx,w,h,t){
    const T=10,s=(t%T)/T,u=Math.min(w/6.6,h/4),cx=w/2,cy=h/2+u*.4,R=u*2.5,k=.3;
    const chute=PH(s,.04,.12), flaque=PH(s,.1,.22), etale=PH(s,.3,.62), buse=1-PH(s,.22,.3), v=PH(s,.26,.34)*(1-PH(s,.8,.9));
    let ang=0; for(let i=0;i<60;i++){const si=s*(i+.5)/60; ang+=PH(si,.26,.34)*(1-PH(si,.8,.9));} ang*=s/60*T*18;
    ctx.strokeStyle=COL.wall; ctx.lineWidth=1.3; ctx.globalAlpha=.35;   // la cuve
    ctx.beginPath(); ctx.ellipse(cx,cy+u*.15,R*1.28,R*1.28*k,0,0,Math.PI); ctx.moveTo(cx-R*1.28,cy+u*.15); ctx.lineTo(cx-R*1.28,cy-u*.3); ctx.moveTo(cx+R*1.28,cy+u*.15); ctx.lineTo(cx+R*1.28,cy-u*.3); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.25; ctx.fillRect(cx-u*.28,cy+u*.08,u*.56,u*1.1);   // l'axe
    ctx.beginPath(); ctx.ellipse(cx,cy+u*.07,R,R*k,0,0,TAU); ctx.fill();                        // la tranche de la plaque
    ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=1; ctx.fillStyle="#000"; ctx.beginPath(); ctx.ellipse(cx,cy,R,R*k,0,0,TAU); ctx.fill(); ctx.globalCompositeOperation="source-over";
    ctx.fillStyle=COL.fluid; ctx.fill(); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.8; ctx.stroke();
    const rp=R*(.08+.22*flaque+.7*etale), hd=u*.22*flaque*Math.pow(1-etale,2);
    if(flaque>0){const co=(rp*k+hd)*4/3;   // la flaque : un dôme qui s'aplatit en film
      ctx.fillStyle=COL.uv; ctx.globalAlpha=.6-.32*etale; ctx.beginPath(); ctx.ellipse(cx,cy,rp,rp*k,0,0,Math.PI); ctx.bezierCurveTo(cx-rp,cy-co,cx+rp,cy-co,cx+rp,cy); ctx.fill();
      const an=v*(1-PH(s,.6,.76));          // des anneaux courent vers le bord tant que l'épaisseur n'est pas uniforme
      if(an>0){ctx.strokeStyle=COL.fg; ctx.lineWidth=1; for(let i=0;i<3;i++){const q=((t*.55)+i/3)%1, rr=rp*(.15+.85*q); ctx.globalAlpha=.24*an*(1-q); ctx.beginPath(); ctx.ellipse(cx,cy,rr,rr*k,0,0,TAU); ctx.stroke();}}}
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.75;   // trois repères qui tournent avec la plaque
    for(let i=0;i<3;i++){const a=ang+i*TAU/3; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9*k,1.7,0,TAU); ctx.fill();}
    const jet=v*(1-PH(s,.42,.62));   // l'excès projeté
    if(jet>0){ctx.fillStyle=COL.uv; for(let i=0;i<18;i++){const ph=t*1.8+RND(i), q=ph%1, a=RND(i+9+Math.floor(ph))*TAU, r=rp+q*u*1.3;
      ctx.globalAlpha=.8*jet*(1-q); ctx.beginPath(); ctx.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*k+q*q*u*.3,1.6,0,TAU); ctx.fill();}}
    if(buse>0){const by=cy-u*1.75-(1-buse)*u*1.2; ctx.globalAlpha=.8*buse; ctx.strokeStyle=COL.wall; ctx.lineWidth=1.3; ctx.strokeRect(cx-u*.07,by-u*.9,u*.14,u*.9);
      if(chute>0&&chute<1){ctx.fillStyle=COL.uv; ctx.globalAlpha=.75; ctx.beginPath(); ctx.arc(cx,by+u*.1+(cy-by-u*.1)*chute*chute,u*.11,0,TAU); ctx.fill();}}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.94,1)));
  },
  /* Écriture directe au laser, vue de dessus : le spot balaie la plaque ligne à ligne et n'insole que les points du motif,
     ici un mélangeur en serpentin. Pas de masque. */
  ecriture(ctx,w,h,t){
    const T=10,s=(t%T)/T,W=Math.min(w*.8,h*1.5),H=Math.min(h*.72,W*.56),X=(w-W)/2,Y=(h-H)/2,nx=48,ny=Math.max(12,Math.round(48*H/W)),px=W/nx,py=H/ny;
    const prog=Math.min(1,s/.84)*ny, row=Math.floor(prog), fx=prog-row;
    const dans=(i,j)=>{const x=(i+.5)/nx,y=(j+.5)/ny,b=yc=>Math.abs(y-yc)<.075;
      return ((b(.2)||b(.5)||b(.8))&&x>.12&&x<.88)||(x>.8&&x<.88&&y>.2&&y<.5)||(x>.12&&x<.2&&y>.5&&y<.8)||(b(.2)&&x<=.12)||(b(.8)&&x>=.88);};
    ctx.fillStyle=COL.fluid; ctx.fillRect(X,Y,W,H); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.5; ctx.lineWidth=1.2; ctx.strokeRect(X,Y,W,H);
    ctx.fillStyle=COL.uv; ctx.globalAlpha=.5;
    for(let j=0;j<=Math.min(row,ny-1);j++)for(let i=0;i<nx;i++){if(j===row&&i>=fx*nx)break; if(dans(i,j))ctx.fillRect(X+i*px+.4,Y+j*py+.4,px-.8,py-.8);}
    if(s<.84&&row<ny){const i=Math.floor(fx*nx), on=dans(i,row), x=X+fx*W, y=Y+(row+.5)*py;
      ctx.strokeStyle=COL.uv; ctx.globalAlpha=.25; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(X,y); ctx.lineTo(X+W,y); ctx.stroke();
      ctx.fillStyle=on?COL.fg:COL.uv; ctx.globalAlpha=on?1:.45; if(on)glow(ctx,COL.uv,16); ctx.beginPath(); ctx.arc(x,y,on?2.8:1.6,0,TAU); ctx.fill(); ctx.shadowBlur=0;}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.94,1)));
  },
  /* Moulage du PDMS, vu en coupe : le PDMS liquide est coulé sur le moule, les bulles remontent pendant le dégazage ;
     une fois réticulé, le bloc est découpé et décollé : il porte en creux l'empreinte des motifs de résine. */
  moulage(ctx,w,h,t){
    const T=12,s=(t%T)/T,u=Math.min(w/7.2,h/4.4),cx=w/2,yb=h/2+u*1.2,dw=u*5.6,dh=u*1.25,x0=cx-dw/2,wt=u*.12,yw=yb-wt;
    const coule=PH(s,.05,.32), filet=PH(s,.03,.06)*(1-PH(s,.3,.34)), bulles=PH(s,.3,.36)*(1-PH(s,.5,.56)), coupe=PH(s,.56,.62), pele=PH(s,.64,.84);
    const lv=u*.85*coule, fh=Math.min(u*.24,lv), feat=[[.22,.34],[.44,.56],[.66,.78]], fx=f=>x0+f*dw, mx=u*.45;
    ctx.lineJoin="round"; ctx.strokeStyle=COL.wall; ctx.globalAlpha=.7; ctx.lineWidth=1.4;   // la boîte
    ctx.beginPath(); ctx.moveTo(x0-u*.12,yb-dh); ctx.lineTo(x0-u*.12,yb+u*.05); ctx.lineTo(x0+dw+u*.12,yb+u*.05); ctx.lineTo(x0+dw+u*.12,yb-dh); ctx.stroke();
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.25; ctx.fillRect(x0,yw,dw,wt);                   // le wafer
    for(const [a,b] of feat){ctx.fillStyle=COL.uv; ctx.globalAlpha=.35; ctx.fillRect(fx(a),yw-u*.24,fx(b)-fx(a),u*.24); ctx.strokeStyle=COL.uv; ctx.globalAlpha=.8; ctx.lineWidth=1.2; ctx.strokeRect(fx(a),yw-u*.24,fx(b)-fx(a),u*.24);}
    const bloc=(xa,xb)=>{const p=[[xa,yw-lv],[xb,yw-lv],[xb,yw]]; for(const [a,b] of feat.slice().reverse()){if(fx(a)<xa||fx(b)>xb)continue; p.push([fx(b),yw],[fx(b),yw-fh],[fx(a),yw-fh],[fx(a),yw]);} p.push([xa,yw]); return p;};
    const pdms=(pts,trait)=>{ctx.beginPath(); poly(ctx,pts); ctx.fillStyle=COL.wall; ctx.globalAlpha=.14; ctx.fill(); if(trait){ctx.strokeStyle=COL.wall; ctx.globalAlpha=.7*trait; ctx.lineWidth=1.2; ctx.stroke();}};
    if(lv>.5){
      if(coupe<=0){pdms(bloc(x0,x0+dw),0); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.6; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x0,yw-lv); ctx.lineTo(x0+dw,yw-lv); ctx.stroke();}
      else{pdms(bloc(x0,x0+mx),coupe); pdms(bloc(x0+dw-mx,x0+dw),coupe);
        ctx.save(); ctx.translate(x0+mx,yw-pele*u*1.3); ctx.rotate(-pele*.1); ctx.translate(-(x0+mx),-yw); pdms(bloc(x0+mx,x0+dw-mx),coupe); ctx.restore();}}
    if(bulles>0){ctx.strokeStyle=COL.wall; ctx.lineWidth=1;
      for(let i=0;i<18;i++){const q=((t*.5)+RND(i+4))%1; ctx.globalAlpha=.6*bulles; ctx.beginPath(); ctx.arc(x0+u*.3+RND(i)*(dw-u*.6),yw-u*.08-q*(lv-u*.16),1.2+RND(i+8)*2,0,TAU); ctx.stroke();}}
    if(filet>0){const lx=cx+u*1.05;   // le filet de PDMS, versé d'en haut
      ctx.strokeStyle=COL.wall; ctx.globalAlpha=.45*filet; ctx.lineWidth=Math.max(2,u*.07)*(1-coule*.5); ctx.lineCap="round";
      ctx.beginPath(); ctx.moveTo(lx+Math.sin(t*3)*1.5,-4); ctx.quadraticCurveTo(lx+Math.sin(t*3+1)*2,(yw-lv)/2,lx,yw-lv); ctx.stroke(); ctx.lineCap="butt";}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.94,1)));
  },
  /* Embossage à chaud, vu en coupe. Les deux plateaux de la presse chauffent (leurs résistances rougissent, la chaleur gagne
     la plaque) ; le vérin descend, le moule s'enfonce dans le thermoplastique ramolli, la presse refroidit sous pression,
     puis remonte : la plaque garde les canaux en creux. */
  embossage(ctx,w,h,t){
    const T=11,s=(t%T)/T,u=Math.min(w/7,h/4.7),cx=w/2,pw=u*5,x0=cx-pw/2,yS=h/2+u*.75,st=u*.44,rr=u*.22,mh=u*.3,pt=u*.44;
    const chauf=PH(s,.03,.2)*(1-PH(s,.56,.74)), pr=PH(s,.24,.4)*(1-PH(s,.74,.86)), mb=yS-u*1.05*(1-pr), pen=Math.max(0,Math.min(1,(mb+rr-yS)/rr)), imp=s<.5?pen:1;
    const rid=[[.2,.3],[.45,.55],[.7,.8]], fx=f=>x0+f*pw, X=x0-u*.3, PW=pw+u*.6;
    ctx.lineJoin="round";
    // un plateau : métal neutre, résistances qui rougissent, et la face de travail qui luit quand elle est chaude
    const plateau=(y,face)=>{ctx.fillStyle=COL.wall; ctx.globalAlpha=.14; ctx.fillRect(X,y,PW,pt);
      ctx.strokeStyle=COL.wall; ctx.globalAlpha=.7; ctx.lineWidth=1.3; ctx.strokeRect(X,y,PW,pt);
      for(let i=0;i<6;i++){const x=X+PW*(i+.5)/6; ctx.beginPath(); ctx.arc(x,y+pt/2,u*.075,0,TAU);
        ctx.strokeStyle=COL.wall; ctx.globalAlpha=.55; ctx.lineWidth=1; ctx.stroke(); ctx.fillStyle=COL.brass; ctx.globalAlpha=.9*chauf; glow(ctx,COL.brass,10*chauf); ctx.fill(); ctx.shadowBlur=0;}
      if(chauf>0){ctx.strokeStyle=COL.brass; ctx.globalAlpha=.75*chauf; ctx.lineWidth=2; glow(ctx,COL.brass,12); ctx.beginPath(); ctx.moveTo(X,face); ctx.lineTo(X+PW,face); ctx.stroke(); ctx.shadowBlur=0;}};
    // le bâti : une traverse en haut, le vérin qui pousse le plateau supérieur, la table en bas
    const haut=mb-mh-pt;
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.45; ctx.lineWidth=1.3;
    ctx.strokeRect(cx-u*.32,-2,u*.64,haut+2);                                                             // le vérin
    ctx.globalAlpha=.3; ctx.beginPath(); ctx.moveTo(X-u*.2,yS+st+pt); ctx.lineTo(X+PW+u*.2,yS+st+pt); ctx.stroke();   // la table
    plateau(yS+st,yS+st);
    // la plaque : sa face supérieure prend l'empreinte à mesure que le moule entre ; elle se teinte un peu quand elle est chaude
    const p=[[x0,yS+st],[x0,yS]]; for(const [a,b] of rid)p.push([fx(a),yS],[fx(a),yS+rr*imp],[fx(b),yS+rr*imp],[fx(b),yS]); p.push([x0+pw,yS],[x0+pw,yS+st]);
    ctx.beginPath(); poly(ctx,p); ctx.fillStyle=COL.a; ctx.globalAlpha=.26; ctx.fill();
    if(chauf>0){ctx.fillStyle=COL.brass; ctx.globalAlpha=.16*chauf; ctx.fill();}
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.9; ctx.lineWidth=1.3; ctx.stroke();
    // le moule, fixé sous le plateau supérieur
    const m=[[x0,mb-mh],[x0+pw,mb-mh],[x0+pw,mb]]; for(const [a,b] of rid.slice().reverse())m.push([fx(b),mb],[fx(b),mb+rr],[fx(a),mb+rr],[fx(a),mb]); m.push([x0,mb]);
    ctx.beginPath(); poly(ctx,m); ctx.fillStyle=COL.wall; ctx.globalAlpha=.34; ctx.fill(); ctx.strokeStyle=COL.wall; ctx.globalAlpha=.85; ctx.lineWidth=1.3; ctx.stroke();
    plateau(haut,mb-mh);
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.95,1)));
  },
  /* Goniomètre, vu de côté comme par sa caméra : l'aiguille forme une goutte, la pose sur l'échantillon et se retire ;
     la goutte s'étale à volume constant jusqu'à son angle d'équilibre, puis les tangentes sont tracées au point de contact.
     Un cycle sur deux, la surface est hydrophile (après un plasma, par exemple) et la goutte s'aplatit. */
  goniometre(ctx,w,h,t){
    const T=9,n=Math.floor(t/T)%2,s=(t%T)/T,u=Math.min(w/7,h/4.4),cx=w/2,ys=h/2+u*1.05,th=(n?38:108)*Math.PI/180;
    const r0=u*.6, V=4/3*Math.PI*r0*r0*r0, gonfle=PH(s,.04,.22), baisse=PH(s,.24,.36), etale=PH(s,.36,.58), leve=PH(s,.4,.56), mes=PH(s,.62,.7);
    const repos=ys-u*2.05, contact=ys-2*r0, tip=s<.4?repos+(contact-repos)*baisse:contact+(repos-contact)*leve;
    ctx.fillStyle=COL.a; ctx.globalAlpha=.22; ctx.fillRect(cx-u*3,ys,u*6,u*.32);
    ctx.strokeStyle=COL.a; ctx.globalAlpha=.9; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(cx-u*3,ys); ctx.lineTo(cx+u*3,ys); ctx.stroke();
    // la goutte : pendante au bout de l'aiguille, puis calotte sphérique de même volume
    const goutte=()=>{ctx.beginPath(); if(s<.36){const r=r0*Math.cbrt(gonfle); if(r<.5)return false; ctx.arc(cx,tip+r,r,0,TAU);}
      else{const q=Math.PI-(Math.PI-th)*etale, c=Math.cos(q), R=Math.cbrt(3*V/(Math.PI*(2-3*c+c*c*c))), a=R*Math.sin(q), yc=ys+R*c;
        ctx.arc(cx,yc,R,Math.atan2(ys-yc,-a),Math.atan2(ys-yc,a)); ctx.closePath();} return true;};
    if(goutte()){ctx.fillStyle=COL.drop; ctx.globalAlpha=.3; ctx.fill(); ctx.strokeStyle=COL.drop; ctx.globalAlpha=.95; ctx.lineWidth=1.6; ctx.stroke();
      if(s>=.36){ctx.save(); ctx.beginPath(); ctx.rect(0,ys,w,u*.32); ctx.clip(); ctx.translate(0,2*ys); ctx.scale(1,-1); goutte();   // le reflet sur l'échantillon
        ctx.fillStyle=COL.drop; ctx.globalAlpha=.12; ctx.fill(); ctx.restore();}}
    ctx.fillStyle=COL.wall; ctx.globalAlpha=.75; ctx.fillRect(cx-u*.05,0,u*.1,tip);                   // l'aiguille
    if(mes>0){const R=Math.cbrt(3*V/(Math.PI*(2-3*Math.cos(th)+Math.pow(Math.cos(th),3)))), a=R*Math.sin(th), L=u*.95, ra=u*.38;
      ctx.strokeStyle=COL.fg; ctx.lineWidth=1.3; ctx.globalAlpha=.8*mes;
      for(const k of[-1,1]){const x=cx+k*a, dx=k>0?-Math.cos(th):Math.cos(th), dy=-Math.sin(th);
        ctx.beginPath(); ctx.moveTo(x-dx*L*.25,ys-dy*L*.25); ctx.lineTo(x+dx*L*mes,ys+dy*L*mes); ctx.stroke();
        ctx.beginPath(); if(k>0)ctx.arc(x,ys,ra,Math.PI,Math.PI+th*mes); else ctx.arc(x,ys,ra,-th*mes,0); ctx.stroke();}
      ctx.setLineDash([3,4]); ctx.globalAlpha=.45*mes; ctx.beginPath(); ctx.moveTo(cx-a-u*.9,ys); ctx.lineTo(cx+a+u*.9,ys); ctx.stroke(); ctx.setLineDash([]);}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.94,1)));
  },
  /* Profilomètre à stylet, vu de côté : la pointe glisse sur l'échantillon et suit son relief ; au-dessus, le profil enregistré
     se trace à mesure. Ses flancs sont un peu adoucis : c'est la forme de la pointe. */
  stylet(ctx,w,h,t){
    const T=9,s=(t%T)/T,u=Math.min(w/8,h/4.6),X0=w*.07,X1=w*.8,ys=h*.76,yp=h*.4,amp=1.5;
    const marches=[[.16,.3,.36],[.42,.5,.36],[.62,.82,.2]];
    const zt=x=>{let m=0; for(const [a,b,e] of marches){const xa=X0+a*(X1-X0), xb=X0+b*(X1-X0), d=Math.max(0,xa-x,x-xb); m=Math.max(m,e*u-d*1.6);} return m;};
    const xp=X0+(X1-X0)*Math.min(1,s/.84);
    ctx.lineJoin="round"; ctx.beginPath(); ctx.moveTo(X0,ys+u*.35); ctx.lineTo(X0,ys);   // l'échantillon et ses marches
    for(const [a,b,e] of marches){const xa=X0+a*(X1-X0), xb=X0+b*(X1-X0); ctx.lineTo(xa,ys); ctx.lineTo(xa,ys-e*u); ctx.lineTo(xb,ys-e*u); ctx.lineTo(xb,ys);}
    ctx.lineTo(X1,ys); ctx.lineTo(X1,ys+u*.35); ctx.closePath(); ctx.fillStyle=COL.a; ctx.globalAlpha=.22; ctx.fill(); ctx.strokeStyle=COL.a; ctx.globalAlpha=.9; ctx.lineWidth=1.3; ctx.stroke();
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.25; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(X0,yp); ctx.lineTo(X1,yp); ctx.stroke();   // la ligne de base du tracé
    ctx.strokeStyle=COL.b; ctx.globalAlpha=1; ctx.lineWidth=1.7; ctx.beginPath();
    for(let x=X0;x<=xp;x+=1.5)ctx[x===X0?"moveTo":"lineTo"](x,yp-zt(x)*amp); ctx.stroke();
    if(s<.84){glow(ctx,COL.b,10); ctx.fillStyle=COL.b; ctx.beginPath(); ctx.arc(xp,yp-zt(xp)*amp,2.4,0,TAU); ctx.fill(); ctx.shadowBlur=0;}
    const ty=ys-zt(xp);   // la pointe, son bras et le chariot
    ctx.fillStyle=COL.fg; ctx.globalAlpha=.9; ctx.beginPath(); ctx.moveTo(xp,ty); ctx.lineTo(xp-u*.1,ty-u*.26); ctx.lineTo(xp+u*.1,ty-u*.26); ctx.fill();
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.8; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(xp,ty-u*.26); ctx.lineTo(xp+u*.8,ys-u*.95); ctx.stroke();
    ctx.lineWidth=1.3; ctx.strokeRect(xp+u*.8,ys-u*1.15,u*.4,u*.4);
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.95,1)));
  },
  /* Microscope électronique à balayage : le faisceau parcourt l'échantillon ligne à ligne et l'image se construit à mesure,
     un réseau de micropiliers vus de biais, aux bords clairs comme sur l'écran de l'instrument. */
  meb(ctx,w,h,t){
    const T=10,s=(t%T)/T,m=Math.min(w,h)*.07,X=m,Y=m,W=w-2*m,H=h-2*m,lh=Math.max(2,H/72),nl=Math.ceil(H/lh),prog=Math.min(1,s/.84)*nl,li=Math.floor(prog),fx=prog-li;
    ctx.save(); ctx.beginPath(); ctx.rect(X,Y,W,li*lh); ctx.rect(X,Y+li*lh,W*fx,lh); ctx.clip();
    ctx.fillStyle=COL.fg; ctx.globalAlpha=.06; ctx.fillRect(X,Y,W,H);
    ctx.globalAlpha=.035; for(let i=0;i<nl;i+=2)ctx.fillRect(X,Y+i*lh,W,lh);
    const p=Math.min(W,H)/3.6, r=p*.24, hp=p*.24;
    for(let j=-1;j*p*.78<H+p;j++)for(let i=-1;i*p<W+p;i++){const x=X+(i+.5+(j%2?.5:0))*p, y=Y+(j+.4)*p*.78;
      ctx.fillStyle=COL.fg; ctx.globalAlpha=.1; ctx.beginPath(); ctx.ellipse(x+r*.5,y+hp+r*.2,r*1.05,r*.45,0,0,TAU); ctx.fill();   // l'ombre au pied
      ctx.globalAlpha=.2; ctx.beginPath(); ctx.moveTo(x-r,y); ctx.lineTo(x-r,y+hp); ctx.ellipse(x,y+hp,r,r*.5,0,Math.PI,0,true); ctx.lineTo(x+r,y); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=.12; ctx.beginPath(); ctx.ellipse(x,y,r,r*.5,0,0,TAU); ctx.fill();
      ctx.strokeStyle=COL.fg; ctx.globalAlpha=.85; ctx.lineWidth=1.6; ctx.stroke();
      ctx.globalAlpha=.5; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x-r,y); ctx.lineTo(x-r,y+hp); ctx.moveTo(x+r,y); ctx.lineTo(x+r,y+hp); ctx.stroke();}
    ctx.restore();
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.4; ctx.lineWidth=1.2; ctx.strokeRect(X,Y,W,H);
    if(s<.84){const y=Y+li*lh+lh/2; ctx.globalAlpha=1; ctx.fillStyle=COL.fg; glow(ctx,COL.fg,12); ctx.beginPath(); ctx.arc(X+W*fx,y,2.2,0,TAU); ctx.fill(); ctx.shadowBlur=0;}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,1-PH(s,.94,1));
  },
  /* Micropatterning par projection UV, vu de dessus : les motifs sont insolés un à un sur une surface antiadhésive, qui devient
     adhésive à ces endroits ; les cellules déposées s'y fixent et prennent la forme du motif, les autres sont rincées. */
  patterning(ctx,w,h,t){
    const T=12,s=(t%T)/T,cols=4,rows=2,p=Math.min(w*.8/cols,h*.78/rows),ox=w/2-(cols-1)*p/2,oy=h/2-(rows-1)*p/2,rd=p*.3,rc=p*.13;
    ctx.fillStyle=COL.fluid; ctx.fillRect(w/2-cols*p/2,h/2-rows*p/2,cols*p,rows*p);
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.3; ctx.lineWidth=1.2; ctx.strokeRect(w/2-cols*p/2,h/2-rows*p/2,cols*p,rows*p);
    const forme=(x,y,j,g)=>{ctx.beginPath(); if(j===0)ctx.arc(x,y,rd*g,0,TAU); else ctx.roundRect(x-rd*1.25*g,y-rd*.32*g,rd*2.5*g,rd*.64*g,rd*.3*g);};
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=j*cols+i, e0=.05+n*.04, x=ox+i*p, y=oy+j*p;
      const lum=PH(s,e0,e0+.012)*(1-PH(s,e0+.03,e0+.045)), marque=PH(s,e0+.02,e0+.05);
      if(marque>0){forme(x,y,j,1); ctx.fillStyle=COL.b; ctx.globalAlpha=.1*marque; ctx.fill(); ctx.strokeStyle=COL.b; ctx.globalAlpha=.35*marque; ctx.lineWidth=1; ctx.stroke();}
      if(lum>0){ctx.strokeStyle=COL.uv; ctx.globalAlpha=.4*lum; ctx.lineWidth=1; ctx.strokeRect(x-p*.45,y-p*.45,p*.9,p*.9);
        forme(x,y,j,1); ctx.fillStyle=COL.uv; ctx.globalAlpha=.75*lum; glow(ctx,COL.uv,16); ctx.fill(); ctx.shadowBlur=0;}}
    // les cellules : une par motif, plus quelques-unes à côté, qui seront rincées
    const etale=PH(s,.56,.78), rince=PH(s,.6,.72);
    for(let n=0;n<13;n++){const sur=n<8, i=n%cols, j=Math.floor(n/cols)%rows, arr=PH(s,.42+n*.008,.48+n*.008); if(arr<=0)continue;
      let x,y,al=arr;
      if(sur){x=ox+i*p+(RND(n)-.5)*rd*.7*(1-etale); y=oy+j*p+(RND(n+3)-.5)*rd*.5*(1-etale);}
      else{x=ox-p*.5+((n-8)+.5)*p*.8+rince*p*1.2; y=oy+p*.5+(RND(n+11)-.5)*p*.2; al*=1-rince; if(al<=0)continue;}
      if(sur&&etale>0){const g=etale, cw=rc+((j===0?rd*.94:rd*1.2)-rc)*g, chh=j===0?cw:rc+(rd*.29-rc)*g;
        ctx.beginPath(); ctx.roundRect(x-cw,y-chh,2*cw,2*chh,Math.min(cw,chh));}
      else{ctx.beginPath(); ctx.arc(x,y,rc,0,TAU);}
      ctx.fillStyle=COL.cell1; ctx.globalAlpha=.18*al; ctx.fill(); ctx.strokeStyle=COL.cell1; ctx.globalAlpha=.85*al; ctx.lineWidth=1.2; ctx.stroke();
      ctx.fillStyle=COL.cell1; ctx.globalAlpha=.9*al; glow(ctx,COL.cell1,8); ctx.beginPath(); ctx.arc(x,y,rc*.42,0,TAU); ctx.fill(); ctx.shadowBlur=0;}
    ctx.globalAlpha=1;
    fondu(ctx,w,h,PH(s,0,.04)*(1-PH(s,.94,1)));
  },
};
/* Chaque schéma joue deux cycles quand il entre dans le champ, puis s'arrête sur une image lisible (sa « pose »). Il reprend tant
   que le curseur est dessus, ou pour un cycle après un appui, et revient s'arrêter à la pose. Décision du 25/11/2026 : un mouvement
   permanent en tête de page distrait de la lecture. La préférence « réduire les animations » du système n'y change rien
   (choix du 23/11/2026 : beaucoup de PC la coupent par défaut).
   CYCLES : pour chaque schéma, la durée d'un cycle en secondes, puis la pose, en fraction du cycle. */
const CYCLES={litho:[9,.9],profilo:[9,.88],usinage:[11,.9],femto:[9,.85],print3d:[10,.9],melangeur:[6,0],micro:[6,0],droplets:[6,0],
  plasma:[12,.92],depot:[11,.9],pulverisation:[10,.86],liftoff:[12,.92],laser:[10,.92],plotter:[11,.93],tournette:[10,.91],ecriture:[10,.9],
  moulage:[12,.9],embossage:[11,.92],goniometre:[9,.85],stylet:[9,.9],meb:[10,.9],patterning:[12,.9]};
const canv=$$("canvas[data-scene]").filter(c=>SCENES[c.dataset.scene]).map(c=>{const [T,pose]=CYCLES[c.dataset.scene]||[10,.9];
  return {c,ctx:c.getContext("2d"),scene:c.dataset.scene,hero:!!c.dataset.hero,vis:false,w:0,h:0,T,pose,tl:0,stop:(2+pose)*T,joue:true,n:0};});
if(canv.length){
  const io=new IntersectionObserver(es=>es.forEach(e=>{const o=canv.find(x=>x.c===e.target);if(o)o.vis=e.isIntersecting}),{rootMargin:"0px"});
  canv.forEach(o=>io.observe(o.c));
  const prochainePose=o=>{let s=(Math.floor(o.tl/o.T)+o.pose)*o.T; if(s<=o.tl+.05)s+=o.T; return s;};
  canv.forEach(o=>{
    o.c.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){o.joue=true;o.stop=Infinity;}});
    o.c.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")o.stop=prochainePose(o);});
    o.c.addEventListener("click",()=>{if(!o.joue){o.joue=true;o.stop=prochainePose(o);}});   /* au doigt : un cycle de plus */
  });
  const fit=o=>{const r=o.c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);
    const change=!!(W&&H&&(o.c.width!==W||o.c.height!==H)); if(change){o.c.width=W;o.c.height=H;} o.w=r.width;o.h=r.height;o.d=d; return change;};
  let avant=0;
  const frame=ms=>{const dt=Math.min(.1,(ms-avant)/1000||0); avant=ms;
    const impose=typeof window.TOFF==="number";   /* TOFF : une horloge commune imposée de l'extérieur, pour les captures et la vidéo */
    for(const o of canv){if(!o.vis)continue; const change=fit(o); if(!o.w||!o.h)continue;
      if(impose)o.tl=ms/1000-window.TOFF;
      else if(o.joue){o.tl+=dt; if(o.tl>=o.stop){o.tl=o.stop;o.joue=false;}}
      else if(!change&&(o.n=(o.n+1)%30))continue;   /* à l'arrêt : on ne redessine qu'au changement de taille, et deux fois par seconde pour suivre un changement de mode */
      o.ctx.setTransform(o.d,0,0,o.d,0,0); o.ctx.clearRect(0,0,o.w,o.h); SCENES[o.scene](o.ctx,o.w,o.h,o.tl,o.hero);}
    requestAnimationFrame(frame);};
  requestAnimationFrame(frame);
}

/* ---------- EN-TÊTE : méga-menu au survol, menu mobile ---------- */
const nav=$("#nav"), items=$$("#menu li[data-menu]");
let closeT;
function openMenu(id){clearTimeout(closeT);items.forEach(li=>li.classList.toggle("open",li.dataset.menu===id));
  $$(".mega-panel").forEach(p=>p.classList.toggle("on",p.dataset.panel===id));nav.classList.toggle("has-open",!!id);}
items.forEach(li=>{li.addEventListener("mouseenter",()=>openMenu(li.dataset.menu));li.addEventListener("focusin",()=>openMenu(li.dataset.menu));});
$$("#menu li:not([data-menu])").forEach(li=>li.addEventListener("mouseenter",()=>openMenu(null)));
nav.addEventListener("mouseleave",()=>{closeT=setTimeout(()=>openMenu(null),220)});
nav.addEventListener("focusout",e=>{if(!nav.contains(e.relatedTarget))openMenu(null)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")openMenu(null)});
const onScroll=()=>nav.classList.toggle("solid",scrollY>40);
addEventListener("scroll",onScroll,{passive:true}); onScroll();
const mob=$("#mobile"), burger=$("#burger");
burger.addEventListener("click",()=>{const on=mob.classList.toggle("on");burger.setAttribute("aria-expanded",on)});

/* ---------- ONGLETS DE LA RUBRIQUE : la page courante est amenée dans le champ (la rangée défile sur petit écran) ---------- */
{const ici=$(".sous-nav a[aria-current]"), rang=ici&&ici.parentElement;
  if(rang&&rang.scrollWidth>rang.clientWidth)rang.scrollLeft=Math.max(0,ici.offsetLeft-(rang.clientWidth-ici.offsetWidth)/2);}

/* ---------- ACCUEIL : la photo du pôle survolé ----------
   Chaque ligne de la liste des pôles montre sa photo dans le cadre de droite (écrans larges ; sur petit écran la photo est dans la ligne). */
{const vues=$$(".poles-vue figure");
  $$(".poles-liste a").forEach((a,i)=>{const voir=()=>vues.forEach((v,j)=>v.classList.toggle("on",j===i));
    a.addEventListener("mouseenter",voir); a.addEventListener("focus",voir);});}

/* ---------- COPIE DE LA PHRASE, FORMULAIRE ---------- */
$$("[data-copier]").forEach(b=>{const txt=b.textContent; b.onclick=()=>{const t=$(b.dataset.copier).textContent.replace(/[«»]/g,"").trim();
  try{navigator.clipboard.writeText(t);b.textContent="Copiée"}catch(_){b.textContent="Sélectionnez le texte"} setTimeout(()=>b.textContent=txt,1800)};});
/* Formulaire de contact : aucun serveur, il ouvre le logiciel de messagerie du visiteur avec le message prérempli. */
const fc=$("form.contact");
if(fc)fc.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(fc), v=k=>(d.get(k)||"").toString().trim();
  const corps=`${v("message")}\n\n${v("nom")}\n${v("organisme")}\n${v("courriel")}`;
  location.href=`mailto:${fc.dataset.mail}?subject=${encodeURIComponent(`[${v("objet")}] ${v("organisme")}`)}&body=${encodeURIComponent(corps)}`;});
