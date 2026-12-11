/* Profilomètre à stylet, vu de côté. 1 la pointe descend et se pose sur l'échantillon ; 2 elle glisse à vitesse constante, son
   levier pivote et suit marche et canal, le profil se trace au-dessus à mesure ; 3 la pointe se relève, le profil complet reste,
   la cote donne la hauteur de la marche. */
(() => {
  const YS = 150, E = 22, X0 = 110, X1 = 430, BLOCS = [[150, 210], [270, 320], [360, 425]];
  // hauteur suivie par la pointe : les flancs sont adoucis (rayon de la pointe)
  const z = x => { let m = 0; for (const [a, b] of BLOCS) m = Math.max(m, E - 2.2 * Math.max(0, a - x, x - b)); return Math.max(0, m); };
  const blocs = BLOCS.map(([a, b]) => `<rect class="s-res" x="${a}" y="${YS - E}" width="${b - a}" height="${E}"/>`).join("");
  (window.COUPES = window.COUPES || {}).stylet = {
    vb: "0 0 470 212",
    duree: 16000,
    etapes: ["Pose de la pointe", "Balayage de la surface", "Profil enregistré"],
    bornes: [0, .2, .72, 1],
    fixes: [.14, .45, .9],
    legende: [["s-res", "résine"], ["s-outil", "stylet et levier"], ["trait:s-trait", "profil enregistré"]],
    dessin:
      '<g class="a-tout">'
      + `<rect class="s-metal" x="14" y="192" width="442" height="12"/>`
      + `<rect fill="url(#hach)" x="20" y="${YS}" width="430" height="42"/><rect class="s-trait" x="20" y="${YS}" width="430" height="42"/>${blocs}`
      + '<rect class="s-trait leger" x="20" y="6" width="430" height="54"/><path class="s-trait leger" stroke-dasharray="3 3" d="M20 54H450"/>'
      + '<path class="s-trait a-trace" d="M0 0"/><circle class="s-fleche a-pt" r="3"/>'
      + '<g class="a-cote" opacity="0"><path class="s-trait leger" stroke-dasharray="3 3" d="M132 128H150"/><path class="s-trait fin" d="M138 134V144"/>'
      + '<path class="s-fleche" d="M138 129l-3 6h6zM138 149l-3-6h6z"/></g>'
      + '<g class="a-sty"><rect class="s-metal" x="-104" y="68" width="42" height="32"/><path class="s-outil a-levier"/><path class="s-outil a-pointe"/>'
      + '<circle class="s-trait" fill="#fff" cx="-62" cy="92" r="3"/></g>'
      + '</g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c);
      const fin = 1 - ph(s, .965, 1);
      vis(q(".a-tout"), ph(s, 0, .025) * fin);
      const xt = X0 + (X1 - X0) * Math.min(1, Math.max(0, (s - .22) / .48));
      const ytip = YS - z(xt) - 28 * (1 - ph(s, .04, .16)) - 26 * ph(s, .9, .95);
      q(".a-sty").setAttribute("transform", `translate(${xt.toFixed(2)} 0)`);
      q(".a-levier").setAttribute("d", `M-62 89.5L0 ${(ytip - 20.5).toFixed(2)}V${(ytip - 15.5).toFixed(2)}L-62 94.5Z`);
      q(".a-pointe").setAttribute("d", `M-5 ${(ytip - 18).toFixed(2)}H5L0 ${ytip.toFixed(2)}Z`);
      // le profil enregistré : même abscisse que l'échantillon, amplifié, au-dessus
      let d = `M${X0} ${54 - z(X0) * 1.4}`;
      for (let x = X0 + 2; x < xt; x += 2) d += `L${x} ${(54 - z(x) * 1.4).toFixed(1)}`;
      d += `L${xt.toFixed(1)} ${(54 - z(xt) * 1.4).toFixed(1)}`;
      q(".a-trace").setAttribute("d", d);
      attr(q(".a-pt"), { cx: xt, cy: 54 - z(xt) * 1.4 });
      vis(q(".a-pt"), 1 - ph(s, .9, .93));
      vis(q(".a-cote"), ph(s, .76, .8));
    },
  };
})();
