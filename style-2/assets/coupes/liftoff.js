/* Lift-off. 1 le métal tombe à la verticale : il couvre le dessus de la résine et le substrat entre les flancs en surplomb,
   sans les joindre ; 2 le solvant monte, dissout la résine et emporte le métal qu'elle portait ; 3 le solvant se retire,
   il reste les pistes, une cote donne leur largeur. */
(() => {
  const B = [[120, 175], [235, 365], [425, 480]], O = [[175, 235], [365, 425]], NA = 24;
  const R = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const poly = ([a, b]) => `M${a + 8} 160L${b - 8} 160L${b} 120L${a} 120Z`;
  (window.COUPES = window.COUPES || {}).liftoff = {
    vb: "66 6 468 212",
    duree: 14000,
    etapes: ["Dépôt du métal", "Dissolution de la résine", "Pistes métalliques"],
    bornes: [0, .36, .72, 1],
    fixes: [.3, .6, .9],
    legende: [["s-res", "résine"], ["s-or", "métal déposé"], ["s-liquide", "solvant"], ["s-atome", "atomes de métal"]],
    dessin:
      '<rect x="120" y="160" width="360" height="16" fill="url(#hach)"/><rect class="s-trait" x="120" y="160" width="360" height="16"/>'
      + O.map(([a, b]) => `<rect class="s-or a-mb" x="${a}" y="160" width="${b - a}" height="0"/>`).join("")
      + B.map(b => `<path class="s-res a-res" d="${poly(b)}"/>`).join("")
      + B.map(([a, b]) => `<rect class="s-or a-mh" x="${a}" y="120" width="${b - a}" height="0"/>`).join("")
      + `<g class="a-atomes" opacity="0">${Array.from({ length: NA }, () => '<circle class="s-atome" r="2.2"/>').join("")}</g>`
      + '<rect class="s-liquide a-liq" x="120" y="160" width="360" height="0" opacity="0"/>'
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M175 128v18M235 128v18M179 137H231"/><path class="s-fleche" d="M175 137l8-3.5v7zM235 137l-8-3.5v7z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      // 1. le dépôt, à la verticale : sur la résine et au sol, pas sur les flancs
      const dep = ph(s, .08, .32), m = 8 * dep;
      const dis = ph(s, .4, .62), lift = ph(s, .46, .62);   // le métal ne se soulève qu'une fois dans le bain
      qa(".a-mb").forEach((el, i) => {
        // le métal du sol reste (entre les arêtes hautes de la résine)
        attr(el, { y: 160 - m, height: m });
        vis(el, m > .3 ? fin : 0);
      });
      qa(".a-mh").forEach((el, i) => {
        // le métal du dessus se soulève avec la résine qui se dissout, puis s'en va
        const al = (1 - ph(dis, .45, .95)) * fin;
        attr(el, { height: m, x: B[i][0] - Math.sign((B[i][0] + B[i][1]) / 2 - 300) * 10 * lift   /* vers le milieu : rien ne sort du bain */ });
        el.setAttribute("transform", `rotate(${((R(i + 5) - .5) * 16 * lift).toFixed(1)} ${(B[i][0] + B[i][1]) / 2} 120)`);
        vis(el, m > .3 ? al : 0);
        el.setAttribute("y", +(120 - m - 14 * lift * (.6 + .4 * R(i))).toFixed(2));   // il flotte dans le bain, sans en sortir
      });
      qa(".a-res").forEach((el, i) => {
        const [a, b] = B[i], r = 1 - dis, c = (a + b) / 2, sx = 1 - .5 * dis;
        el.setAttribute("transform", `translate(${c} 160) scale(${sx.toFixed(3)} ${(1 - .3 * dis).toFixed(3)}) translate(${-c} -160)`);
        vis(el, s < .96 ? (r > 0 ? r : 0) : 0);
      });
      // atomes en chute verticale, tant que le métal se dépose
      const pl = ph(s, .05, .08) * (1 - ph(s, .3, .34));
      vis(q(".a-atomes"), pl);
      q(".a-atomes").querySelectorAll("circle").forEach((c, i) => {
        const x = 124 + R(i) * 352, f = ((t / 1200) + R(i + 9)) % 1, top = 24;
        const sur = B.some(([a, b]) => x >= a && x <= b);
        const yb = (sur ? 120 : 160) - m;
        attr(c, { cx: x, cy: top + (yb - top) * f });
      });
      // 2. le solvant monte, dissout, puis se retire
      const niv = 66 * ph(s, .4, .47) * (1 - ph(s, .66, .72));
      attr(q(".a-liq"), { y: 160 - niv, height: niv });
      vis(q(".a-liq"), niv > .5 ? .55 : 0);
      // 3. les pistes, avec leur cote
      vis(q(".a-cote"), ph(s, .74, .78) * (1 - ph(s, .93, .96)));
    },
  };
})();
