/* Gravure du verre au laser femtoseconde, en coupe. 1 le faisceau focalisé balaie ligne par ligne, du fond vers la surface,
   le volume du futur canal : le verre s'y modifie ; 2 la plaque est dans le bain d'attaque, qui dissout le volume modifié
   de la surface vers le fond ; 3 la plaque sortie du bain porte un canal ouvert, dont on lit la largeur. */
(() => {
  const TOP = 110, BAS = 180, CX0 = 265, CX1 = 335, PROF = 40, N = 5, H = PROF / N;
  const rangs = Array.from({ length: N }, (_, k) => `<rect class="s-ins a-rang" style="stroke-width:.8" x="${CX0}" y="${TOP + PROF - H * (k + 1)}" width="0" height="${H}"/>`).join("");
  (window.COUPES = window.COUPES || {}).femto = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Écriture dans le verre", "Attaque chimique", "Canal gravé"],
    bornes: [0, .4, .78, 1],
    fixes: [.2, .6, .93],
    legende: [["s-verre", "verre (silice fondue)"], ["s-ins", "verre modifié par le laser"], ["s-liquide", "bain d'attaque"]],
    dessin:
      '<g class="a-tout">'
      + '<rect class="s-liquide a-bain" x="100" y="186" width="400" height="0"/>'
      + '<path class="s-trait a-cuve" d="M100 94V186H500V94" opacity="0"/>'
      + '<rect class="s-outil" x="100" y="186" width="400" height="8"/><rect class="s-outil" x="150" y="180" width="24" height="6"/><rect class="s-outil" x="426" y="180" width="24" height="6"/>'
      + '<path class="s-verre a-verre"/>'
      + rangs
      + '<g class="a-obj" opacity="0"><path class="s-faisceau a-cone"/><path class="s-outil a-lentille"/></g>'
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M265 106V90M335 106V90M270 96H330"/><path class="s-fleche" d="M265 96l7-3.5v7zM335 96l-7-3.5v7z"/></g>'
      + '</g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const lin = (a, b) => Math.min(1, Math.max(0, (s - a) / (b - a)));
      vis(q(".a-tout"), ph(s, 0, .025) * (1 - ph(s, .965, 1)));
      // 1. écriture : un rang après l'autre, en allers et retours ; l'objectif suit le point focal
      const u = (s < .04 ? 0 : Math.min(N, (s - .04) / .064)), k = Math.min(N - 1, Math.floor(u)), p = Math.min(1, u - k);
      const ecrit = s < .4;
      qa(".a-rang").forEach((r, i) => {
        const f = ecrit ? (i < k ? 1 : i === k ? p : 0) : 1;
        const y0 = TOP + PROF - H * (i + 1), front = TOP + PROF * ph(s, .5, .76);
        const haut = Math.max(y0, front), h = y0 + H - haut;
        attr(r, { x: i % 2 ? CX1 - (CX1 - CX0) * f : CX0, width: (CX1 - CX0) * f, y: haut, height: Math.max(0, h) });
        vis(r, h > .3 ? 1 : 0);
      });
      const fx = k % 2 ? CX1 - (CX1 - CX0) * p : CX0 + (CX1 - CX0) * p, fy = TOP + PROF - H * (k + .5), yb = 66;
      q(".a-cone").setAttribute("d", `M${(fx - 14).toFixed(1)} ${yb}H${(fx + 14).toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}Z`);
      q(".a-lentille").setAttribute("d", `M${(fx - 30).toFixed(1)} 24H${(fx + 30).toFixed(1)}V46L${(fx + 14).toFixed(1)} ${yb}H${(fx - 14).toFixed(1)}L${(fx - 30).toFixed(1)} 46Z`);
      vis(q(".a-obj"), ph(s, 0, .03) * (1 - ph(s, .37, .41)));
      // 2. la plaque entre dans le bain ; le volume modifié est dissous de la surface vers le fond
      const d = ph(s, .5, .76), front = TOP + PROF * d;
      q(".a-verre").setAttribute("d", `M120 ${TOP}H${CX0}V${front.toFixed(2)}H${CX1}V${TOP}H480V${BAS}H120Z`);
      const niv = 186 - 92 * ph(s, .41, .47) + 92 * ph(s, .79, .86);
      attr(q(".a-bain"), { y: niv, height: 186 - niv });
      vis(q(".a-bain"), niv < 185.5 ? 1 : 0);
      vis(q(".a-cuve"), ph(s, .4, .43) * (1 - ph(s, .84, .88)));
      // 3. plaque sortie du bain : canal ouvert, cote de largeur
      vis(q(".a-cote"), ph(s, .87, .91));
    },
  };
})();
