/* Micropatterning par projection UV (PRIMO, microscope inversé). 1 l'image UV monte à travers l'objectif et la lamelle ;
   la couche antiadhésive disparaît là où elle est éclairée ; 2 les protéines se fixent seulement dans ces ouvertures ;
   3 les cellules sédimentent et s'étalent sur les motifs de protéines ; le rinçage emporte celles restées rondes. */
(() => {
  const Z = [[195, 245], [275, 325], [355, 405]], TOPC = 133, BASEC = 140;
  const CELL = [[220, 1], [300, 1], [380, 1], [150, 0], [260, 0], [340, 0], [440, 0]];
  const PROT = [[205, 1], [220, 1], [236, 1], [285, 1], [300, 1], [316, 1], [365, 1], [380, 1], [396, 1], [150, 0], [260, 0], [340, 0], [440, 0]];
  const R = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rayons = Z.map(([a, b]) => [a + 8, (a + b) / 2, b - 8].map(x => `<line class="s-uv a-ray" x1="${x}" y1="174" x2="${x}" y2="152"/><path class="s-uvp" d="M${x - 4} 152h8l-4-10z"/>`).join("")).join("");
  (window.COUPES = window.COUPES || {}).patterning = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Projection du motif", "Adsorption des protéines", "Adhésion des cellules"],
    bornes: [0, .34, .67, 1],
    fixes: [.17, .55, .945],
    legende: [["trait:s-trait", "couche antiadhésive"], ["trait:s-uv", "lumière projetée"], ["s-proteine", "protéines"], ["s-cellule", "cellules"]],
    dessin:
      '<rect class="s-verre" x="120" y="140" width="360" height="16"/>'
      + '<rect class="s-liquide a-liq" x="120" y="46" width="360" height="94" opacity="0"/>'
      + '<path fill="url(#points)" stroke="none" class="a-couche-f"/><path class="s-trait fin a-couche"/>'
      + Z.map(([a, b]) => `<rect class="s-proteine a-pr" x="${a}" y="135" width="${b - a}" height="5" opacity="0"/>`).join("")
      + PROT.map(() => '<circle class="s-proteine a-p" r="3.2"/>').join("")
      + CELL.map(() => '<g class="a-c"><ellipse class="s-cellule" rx="12" ry="12"/><circle class="s-trait fin" r="4"/></g>').join("")
      + `<g class="a-obj" opacity="0">${rayons}</g>`
      + '<path class="s-outil" d="M190 214V196H208L224 172H376L392 196H410V214Z"/>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      // 1. la lumière monte par en dessous ; la couche antiadhésive disparaît aux endroits éclairés
      const lum = ph(s, .04, .08) * (1 - ph(s, .24, .28));
      vis(q(".a-obj"), lum);
      qa(".a-ray").forEach(l => l.style.strokeDashoffset = (t * .03) % 12);
      const ab = ph(s, .1, .2), hz = 7 * (1 - ab);
      let d = `M120 ${BASEC}V${TOPC}`;
      for (const [a, b] of Z) d += `H${a}V${(BASEC - hz).toFixed(2)}H${b}V${TOPC}`;
      d += `H480V${BASEC}Z`;
      q(".a-couche").setAttribute("d", d); q(".a-couche-f").setAttribute("d", d);
      // 2. le milieu arrive ; les protéines se déposent dans les ouvertures
      const liq = ph(s, .35, .39);
      vis(q(".a-liq"), .5 * liq);
      qa(".a-pr").forEach(el => vis(el, ph(s, .5, .56)));
      qa(".a-p").forEach((c, i) => {
        const [x, sur] = PROT[i], f = ph(s, .38, .52), y0 = 60 + R(i) * 50;
        const y = sur ? y0 + (136 - y0) * f : y0 + Math.sin(t * .0015 + i * 2) * 3;
        attr(c, { cx: x, cy: y });
        vis(c, sur ? ph(s, .37, .39) * (1 - ph(s, .5, .56)) : ph(s, .37, .39) * (1 - ph(s, .6, .66)));
      });
      // 3. les cellules sédimentent ; sur les motifs elles s'étalent, ailleurs elles restent rondes puis le rinçage les emporte
      qa(".a-c").forEach((g, i) => {
        const [x, sur] = CELL[i], f = ph(s, .68 + .015 * i, .8 + .015 * i), sp = sur ? ph(s, .83, .89) : 0, ri = sur ? 0 : ph(s, .89, .93);
        const ry = 12 - 5 * sp, rx = 12 + 12 * sp, rest = sur ? 135 : TOPC, cy = 66 + (rest - 12 - 66) * f + (12 - ry) * f;
        attr(g.firstChild, { rx, ry }); attr(g.lastChild, { cy: 0 });
        g.setAttribute("transform", `translate(${(x + 90 * ri).toFixed(2)} ${cy.toFixed(2)})`);
        vis(g, ph(s, .68, .7) * (sur ? 1 : 1 - ri) * fin);
      });
    },
  };
})();
