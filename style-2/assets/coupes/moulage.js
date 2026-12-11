/* Moulage du PDMS, en coupe en travers du canal. 1 le PDMS est coulé sur le moule (motifs de résine sur wafer), les bulles
   remontent et crèvent à la surface ; 2 à l'étuve, la chaleur monte autour du moule, le PDMS réticule ; 3 les parois s'ôtent, le bloc est décollé
   du wafer : sa face du dessous porte les canaux en creux, au dessin des motifs. */
(() => {
  const NIV = 86, BASE = 150, X0 = 120, X1 = 480, RH = 126;
  const MOTIFS = [[150, 200], [270, 330], [400, 450]];
  const bulles = [[140, 0], [175, 1], [215, 2], [250, 3], [295, 0], [350, 2], [385, 1], [425, 3], [465, 1], [232, 0], [372, 3], [320, 2]];
  const bdessin = bulles.map(([x, k]) => `<circle class="s-trait fin" style="fill:#fff" cx="${x}" cy="130" r="${[3, 4.2, 2.8, 3.6][k]}"/>`).join("");
  const haut = [160, 230, 300, 370, 440].map(x => `<path class="s-chaleur" d="M${x} 80q4-5 0-10t0-10t0-10t0-10"/>`).join("");
  const cotes = [90, 510].map(x => `<path class="s-chaleur" d="M${x} 150q4-5 0-10t0-10t0-10t0-10"/>`).join("");
  const bas = [160, 300, 440].map(x => `<path class="s-chaleur" d="M${x} 202q4-5 0-10t0-10t0-10"/>`).join("");
  const ondes = haut + cotes + bas;
  (window.COUPES = window.COUPES || {}).moulage = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Coulée et dégazage", "Réticulation à l'étuve", "Démoulage"],
    bornes: [0, .36, .6, 1],
    fixes: [.3, .5, .9],
    legende: [["s-res", "motifs en résine"], ["s-pdms", "PDMS"]],
    dessin:
      '<rect x="120" y="150" width="360" height="14" fill="url(#hach)"/><rect class="s-trait" x="120" y="150" width="360" height="14"/>'
      + '<g class="a-bloc"><path class="s-pdms a-pdms"/></g>'
      + MOTIFS.map(([a, b]) => `<rect class="s-res" x="${a}" y="126" width="${b - a}" height="24"/>`).join("")
      + `<g class="a-bulles">${bdessin}</g>`
      + '<g class="a-parois"><path class="s-trait" d="M120 150V80M480 150V80"/></g>'
      + '<line class="s-coulee a-coulee" x1="300" y1="6" x2="300" y2="150" opacity="0"/>'
      + `<g class="a-ondes" opacity="0">${ondes}</g>`,
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      // 1. la coulée monte jusqu'au niveau, puis les bulles remontent et crèvent en surface
      const c = ph(s, .03, .17), Y = BASE - (BASE - NIV) * c, n = Math.max(RH, Y);
      let d = `M${X0} ${BASE}`;
      for (const [a, b] of MOTIFS) d += `H${a}V${n}H${b}V${BASE}`;
      q(".a-pdms").setAttribute("d", d + `H${X1}V${Y}H${X0}Z`);
      vis(q(".a-coulee"), s > .025 && s < .185 ? 1 : 0);
      q(".a-coulee").setAttribute("y2", Y);
      qa(".a-bulles circle").forEach((b, i) => {
        const u = Math.min(1, Math.max(0, (s - .19 - .008 * i) / .12));
        const y0 = 140 - (i * 9) % 40, y = y0 + (NIV + 4 - y0) * u;
        attr(b, { cy: y, cx: bulles[i][0] + 2 * Math.sin(t * .004 + i) });
        vis(b, s > .185 && u < 1 ? 1 : 0);
      });
      // 2. à l'étuve : la chaleur monte autour du moule
      const ch = ph(s, .38, .42) * (1 - ph(s, .56, .6));
      vis(q(".a-ondes"), ch);
      q(".a-ondes").setAttribute("transform", `translate(0 ${(-4 * Math.sin(t * .003)).toFixed(2)})`);
      // 3. les parois s'ôtent, le bloc se lève et se tient au-dessus du wafer, canaux visibles dessous
      vis(q(".a-parois"), 1 - ph(s, .6, .64));
      const lev = ph(s, .64, .78), tilt = 0;   // levée droite : un bloc qui pivote traverserait les motifs (07/12/2026)
      q(".a-bloc").setAttribute("transform", `translate(0 ${(-64 * lev).toFixed(2)}) rotate(${(-tilt).toFixed(2)} 480 150)`);
      vis(q(".a-bloc"), fin);
    },
  };
})();
