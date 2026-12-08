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
/* Style du site : « sombre » (fond marine), « clair » ou « contraste ». Il se choisit par son nom : barre du bas de
   l'écran, pied de page, menu mobile. Le choix est gardé dans le navigateur (localStorage « ipgg-mode »). Sans choix, ou si
   donnees/site.txt dit « choix-du-style: non », le style est celui de la ligne « mode: » (<html data-mode-defaut>). */
const MODES=["sombre","clair","contraste"];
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
function glow(ctx,c,b){ if(c&&c!=="transparent"){ctx.shadowColor=c;ctx.shadowBlur=b*COL.halo}else ctx.shadowBlur=0; }   /* --c-halo : halo entier sur fond sombre, réduit sur fond clair */
const LEGENDES=false;   /* légendes écrites dans les schémas : retirées le 17/11/2026, le texte de la page suffit. true les rétablit */
function etiquette(ctx,txt,x,y,c){ if(!LEGENDES||!txt)return; ctx.font="500 11px "+COL.font; ctx.textAlign="center"; ctx.fillStyle=c||COL.muted; ctx.fillText(txt,x,y); ctx.textAlign="start"; }
const SCENES={
  /* Générateur de gouttes à focalisation d'écoulement : la phase dispersée arrive par la gauche,
     la phase continue par le haut et le bas ; le doigt se pince à la jonction. */
  droplets(ctx,w,h,t,hero){
    const cy=h*.5, ch=hero?Math.min(h*.16,110):Math.min(h*.2,90), x0=hero?w*.24:w*.3, P=.85, v=Math.max(hero?w*.11:w*.16, ch*1.15/P);
    if(hero){ctx.strokeStyle=COL.wall;ctx.globalAlpha=.12;ctx.lineWidth=1;
      for(let i=1;i<6;i++){ctx.beginPath();ctx.arc(x0,cy,ch*i*1.3,0,TAU);ctx.stroke();} ctx.globalAlpha=1;}
    ctx.fillStyle=COL.fluid; ctx.fillRect(0,cy-ch/2,w,ch); ctx.fillRect(x0-ch*.35,0,ch*.7,h);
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
    const ph=(t%P)/P; ctx.fillStyle=COL.drop; glow(ctx,COL.glow,hero?24:12);
    const th=ch*.5; ctx.beginPath(); ctx.roundRect(-10,cy-th/2,x0-ch*.2+10,th,th/2); ctx.fill();
    const tipX=x0-ch*.2+ph*ch*.95, r=ch*.26*(.75+ph*.35), neck=th*(1-ph*.85);
    ctx.beginPath(); ctx.roundRect(x0-ch*.3,cy-neck/2,tipX-(x0-ch*.3),neck,neck/2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tipX,cy,r*1.1,r,0,0,TAU); ctx.fill();
    const n=Math.ceil(w/(v*P))+2;
    for(let k=0;k<n;k++){const age=ph*P+k*P; const x=x0+ch*.75+age*v; if(x>w+ch)continue;
      ctx.beginPath(); ctx.ellipse(x,cy,ch*.36,ch*.32,0,0,TAU); ctx.fill();}
    ctx.shadowBlur=0;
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
    const R=3, dy=Math.min(h*.15,96), y0=Math.round(h*.1+dy*.5), xL=Math.round(w*.2), xR=Math.round(w*.82), cw=2*Math.round(Math.min(dy*.42,36)/2), P=[];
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
    ctx.strokeStyle=degrade(.85,.46); trace(bras[0].slice(0,-1).concat(V[0]));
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
     microscope se déplace le long du canal ; ce qu'il couvre apparaît en fluorescence (noyaux pleins, contours nets). */
  micro(ctx,w,h,t){
    const ch=Math.min(h*.62,h-70), y0=(h-ch)/2, s=ch/3, nx=Math.ceil(w/s)+2, R=ch*.56, cx=w*(.5+.3*Math.sin(t*.32)), cy=y0+ch/2;
    const fond=()=>{ctx.globalAlpha=1; ctx.fillStyle=COL.fluid; ctx.fillRect(0,y0,w,ch);};
    // trois rangées en quinconce ; position, taille et orientation tirées d'une suite fixe ; chaque cellule respire un peu
    const cellules=vif=>{for(let j=0;j<3;j++)for(let i=-1;i<nx;i++){const n=i*7+j*13+50, a=(n*.6180339)%1, b=(n*.7548777)%1, c=(n*.5698403)%1;
      const x=(i+(j%2?.5:0)+(a-.5)*.36)*s, y=y0+(j+.5+(b-.5)*.3)*s, rx=s*(.4+.07*c)*(1+.035*Math.sin(t*.9+n)), ry=s*(.31+.06*a)*(1+.035*Math.cos(t*.7+n)), rot=c*Math.PI;
      ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot,0,TAU);
      if(vif){ctx.globalAlpha=.16; ctx.fillStyle=COL.cell1; ctx.fill(); ctx.globalAlpha=.85; ctx.strokeStyle=COL.cell1; ctx.lineWidth=1.2; ctx.stroke();}
      else{ctx.globalAlpha=.3; ctx.strokeStyle=COL.wall; ctx.lineWidth=1; ctx.stroke();}
      ctx.beginPath(); ctx.arc(x+rx*.14*Math.cos(rot),y+rx*.14*Math.sin(rot),s*.105,0,TAU);
      if(vif){ctx.globalAlpha=.95; ctx.fillStyle=COL.cell1; glow(ctx,COL.cell1,10); ctx.fill(); ctx.shadowBlur=0;}
      else{ctx.globalAlpha=.28; ctx.fillStyle=COL.wall; ctx.fill();}}};
    ctx.save(); ctx.beginPath(); ctx.rect(0,y0,w,ch); ctx.clip(); fond(); cellules(false);
    ctx.beginPath(); ctx.arc(cx,cy,R,0,TAU); ctx.clip();                              // dans le champ : on efface et on redessine en fluorescence
    ctx.globalCompositeOperation="destination-out"; ctx.globalAlpha=1; ctx.fillRect(0,y0,w,ch); ctx.globalCompositeOperation="source-over";
    fond(); cellules(true); ctx.restore();
    ctx.strokeStyle=COL.wall; ctx.globalAlpha=.6; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(0,y0);ctx.lineTo(w,y0);ctx.moveTo(0,y0+ch);ctx.lineTo(w,y0+ch); ctx.stroke();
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
};
const canv=$$("canvas[data-scene]").filter(c=>SCENES[c.dataset.scene]).map(c=>({c,ctx:c.getContext("2d"),scene:c.dataset.scene,hero:!!c.dataset.hero,vis:false,w:0,h:0}));
if(canv.length){
  const io=new IntersectionObserver(es=>es.forEach(e=>{const o=canv.find(x=>x.c===e.target);if(o)o.vis=e.isIntersecting}),{rootMargin:"80px"});
  canv.forEach(o=>io.observe(o.c));
  const fit=o=>{const r=o.c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);
    if(W&&H&&(o.c.width!==W||o.c.height!==H)){o.c.width=W;o.c.height=H;} o.w=r.width;o.h=r.height;o.d=d;};
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame=ms=>{const t=reduce?3.2:ms/1000-(window.TOFF||0); /* TOFF : recale les cycles pour l'enregistrement vidéo */
    for(const o of canv){if(!o.vis)continue; fit(o); if(!o.w||!o.h)continue;
      o.ctx.setTransform(o.d,0,0,o.d,0,0); o.ctx.clearRect(0,0,o.w,o.h); SCENES[o.scene](o.ctx,o.w,o.h,t,o.hero);}
    if(!reduce)requestAnimationFrame(frame);};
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

/* ---------- CASCADE DE CARTES ---------- */
const casEl=$("#cascade");
if(casEl){
  const cascade={el:casEl,pos:0,target:0,cards:$$(".card",casEl),dots:$$("#dots button"),details:$$("#detail .detail-item"),cur:-1,
    init(){const N=this.cards.length;
      this.dots.forEach((b,i)=>b.onclick=()=>this.go(i));
      $("#prev").onclick=()=>this.go(Math.round(this.target)-1);
      $("#next").onclick=()=>this.go(Math.round(this.target)+1);
      let sx=0,sp=0,moved=false,down=false,lastX=0,lastT=0,vel=0; const step=140;
      this.el.addEventListener("pointerdown",e=>{down=true;moved=false;sx=lastX=e.clientX;lastT=performance.now();sp=this.target;vel=0;this.el.setPointerCapture(e.pointerId);this.el.classList.add("drag")});
      this.el.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>4)moved=true;
        const now=performance.now();vel=(e.clientX-lastX)/Math.max(1,now-lastT);lastX=e.clientX;lastT=now;this.target=this.clamp(sp-dx/step)});
      const up=e=>{if(!down)return;down=false;this.el.classList.remove("drag");
        if(!moved){const c=document.elementFromPoint(e.clientX,e.clientY)?.closest(".card");if(c)this.go(+c.dataset.i);return;}
        this.go(Math.round(this.target-vel*2.2));};
      this.el.addEventListener("pointerup",up);this.el.addEventListener("pointercancel",up);
      let wt;this.el.addEventListener("wheel",e=>{const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:(e.shiftKey?e.deltaY:0);if(!d)return;
        e.preventDefault();this.target=this.clamp(this.target+d/step);clearTimeout(wt);wt=setTimeout(()=>this.go(Math.round(this.target)),140)},{passive:false});
      this.el.tabIndex=0;this.el.addEventListener("keydown",e=>{if(e.key==="ArrowRight")this.go(Math.round(this.target)+1);if(e.key==="ArrowLeft")this.go(Math.round(this.target)-1)});
      const h=+(location.hash.match(/^#carte-(\d+)$/)||[])[1];
      this.go(h?h-1:Math.min(1,N-1),true);this.tick();},
    clamp(x){return Math.max(-.3,Math.min(this.cards.length-.7,x))},
    go(i,now){i=Math.max(0,Math.min(this.cards.length-1,i));this.target=i;if(now)this.pos=i;this.showDetail(i)},
    showDetail(i){if(this.cur===i)return;this.cur=i;this.details.forEach((d,j)=>d.hidden=j!==i);this.dots.forEach((b,j)=>b.classList.toggle("on",j===i));},
    layout(){const W=this.cards[0]?.offsetWidth||330;
      this.cards.forEach((c,i)=>{const o=i-this.pos,a=Math.abs(o),op=a>4?0:1-a*.13;
        c.style.transform=`translateX(${o*W*.42}px) translateY(${a*16}px) rotate(${o*5}deg) scale(${1-a*.05})`;
        c.style.opacity=Math.max(0,op);c.style.zIndex=100-Math.round(a*10);c.style.pointerEvents=op<=0?"none":"auto";
        c.classList.toggle("is-center",a<.5);});},
    tick(){const d=this.target-this.pos;this.pos+=Math.abs(d)<.001?d:d*.14;this.layout();
      const r=Math.round(this.target);if(r!==this.cur&&!this.el.classList.contains("drag"))this.showDetail(Math.max(0,Math.min(this.cards.length-1,r)));
      requestAnimationFrame(()=>this.tick())},
  };
  window.cascade=cascade; cascade.init();
}

/* ---------- ONGLETS, GALERIE, COPIE, FORMULAIRE ---------- */
$$("[data-onglets]").forEach(tb=>{const btns=$$("button",tb), panels=$$(tb.dataset.onglets+" > *");
  const sel=i=>{btns.forEach((b,j)=>b.setAttribute("aria-selected",j===i));panels.forEach((p,j)=>p.classList.toggle("on",j===i));};
  btns.forEach((b,i)=>b.onclick=()=>sel(i));});
$$(".gallery").forEach(g=>{let d=false,x0=0,s0=0;
  g.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;d=true;x0=e.clientX;s0=g.scrollLeft;g.style.scrollSnapType="none"});
  addEventListener("pointermove",e=>{if(d)g.scrollLeft=s0-(e.clientX-x0)});
  addEventListener("pointerup",()=>{if(d){d=false;g.style.scrollSnapType=""}});});
$$("[data-copier]").forEach(b=>{const txt=b.textContent; b.onclick=()=>{const t=$(b.dataset.copier).textContent.replace(/[«»]/g,"").trim();
  try{navigator.clipboard.writeText(t);b.textContent="Copiée"}catch(_){b.textContent="Sélectionnez le texte"} setTimeout(()=>b.textContent=txt,1800)};});
/* Formulaire de contact : aucun serveur, il ouvre le logiciel de messagerie du visiteur avec le message prérempli. */
const fc=$("form.contact");
if(fc)fc.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(fc), v=k=>(d.get(k)||"").toString().trim();
  const corps=`${v("message")}\n\n${v("nom")}\n${v("organisme")}\n${v("courriel")}`;
  location.href=`mailto:${fc.dataset.mail}?subject=${encodeURIComponent(`[${v("objet")}] ${v("organisme")}`)}&body=${encodeURIComponent(corps)}`;});
