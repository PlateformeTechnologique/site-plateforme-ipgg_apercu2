/* Impression 3D par dépôt de fil, en coupe verticale. 1 la buse chauffée dépose le fil fondu sur le plateau : les deux
   premières couches, pleines ; 2 couche après couche, la buse remonte d'une hauteur de couche et dépose deux parois ;
   3 la buse se retire, la pièce est terminée : la cote donne sa hauteur. */
(() => {
  const BASE = 196, LH = 9, N = 12, PLEIN = 2, X0 = 150, X1 = 450, MUR = 40, D0 = .03, DL = .06;
  const couches = Array.from({ length: N }, (_, k) => k < PLEIN ? [[X0, X1]] : [[X0, X0 + MUR], [X1 - MUR, X1]]);
  const rects = couches.map((segs, k) => segs.map(([a, b]) => `<rect class="s-plast a-c" x="${a}" y="${BASE - (k + 1) * LH}" width="0" height="${LH}"/>`).join("")).join("");
  (window.COUPES = window.COUPES || {}).impression = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Premières couches", "Parois couche par couche", "Pièce terminée"],
    bornes: [0, .2, .76, 1],
    fixes: [.12, .5, .93],
    legende: [["s-plast", "fil de thermoplastique, pièce"], ["s-outil", "buse, bloc chauffant, plateau"], ["trait:s-chaleur", "chauffe"]],
    dessin:
      '<rect class="s-outil" x="120" y="196" width="360" height="12"/>'
      + `<g class="a-piece">${rects}</g>`
      + '<g class="a-buse" opacity="0"><rect class="s-plast a-fil" x="-3" y="6" width="6" height="40"/>'
      + '<path class="s-outil" d="M-14 -10H14L3 0H-3Z"/><rect class="s-outil" x="-14" y="-26" width="28" height="16"/>'
      + '<path class="s-chaleur" d="M-11 -18l3-4 3 8 3-8 3 8 3-8 3 8 3-4" style="stroke-width:1.2"/></g>'
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M450 88H486M450 196H486M474 93V191"/><path class="s-fleche" d="M474 89l-3.5 7h7zM474 195l-3.5-7h7z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      // les couches : chacune est déposée pendant sa tranche de temps, dans le sens du balayage de la couche
      const els = [...qa(".a-c")]; let i = 0, xn = X0, kn = 0, un = 0;
      couches.forEach((segs, k) => {
        const u = cl((s - D0 - DL * k) / DL), rev = k % 2 === 1, plein = segs.length === 1;
        const ordre = rev ? segs.slice().reverse() : segs;
        ordre.forEach(([a, b], j) => {
          const f = plein ? u : j === 0 ? cl(u / .4) : cl((u - .6) / .4), w = (b - a) * f;
          attr(els[i + segs.findIndex(z => z[0] === a)], { x: rev ? b - w : a, width: w });
        });
        i += segs.length;
        if (s >= D0 + DL * k - 1e-9 && (k === N - 1 || s < D0 + DL * (k + 1))) {
          kn = k;
          if (plein) xn = rev ? X1 - (X1 - X0) * u : X0 + (X1 - X0) * u;
          else {
            const [p, r] = ordre, sp = rev ? -1 : 1, st = z => rev ? z[1] : z[0], len = p[1] - p[0];
            xn = u < .4 ? st(p) + sp * len * cl(u / .4) : u < .6 ? st(p) + sp * len + (st(r) - st(p) - sp * len) * ((u - .4) / .2) : st(r) + sp * len * cl((u - .6) / .4);
          }
          un = u;
        }
      });
      if (s < D0) { xn = X0; kn = 0; }
      // la buse : sa pointe suit le dessus de la couche en cours ; elle remonte et se retire à la fin
      const ty = BASE - (kn + 1) * LH - 40 * ph(s, .76, .86);
      const xf = xn;
      const b = q(".a-buse");
      b.setAttribute("transform", `translate(${xf.toFixed(2)} ${ty.toFixed(2)})`);
      attr(q(".a-fil"), { y: 6 - ty, height: ty - 32 });
      vis(b, ph(s, 0, .03) * (1 - ph(s, .84, .9)));
      vis(q(".a-piece"), fin);
      vis(q(".a-cote"), ph(s, .86, .9) * fin);
    },
  };
})();
