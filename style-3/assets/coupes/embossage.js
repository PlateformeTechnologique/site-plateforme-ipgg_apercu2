/* Embossage à chaud, en coupe. 1 les deux plateaux de la presse chauffent, le moule est au-dessus de la plaque ; 2 le
   plateau supérieur descend, les reliefs du moule s'enfoncent dans le thermoplastique ramolli ; 3 les plateaux refroidissent
   sous pression ; 4 le plateau remonte : la plaque démoulée porte les canaux en creux, dont la cote est relevée. */
(() => {
  const DENTS = [[190, 220], [290, 320], [390, 420]], TOP = 140, H = 16;
  const zig = y => { let d = `M112 ${y}`; for (let x = 112, i = 0; x < 484; x += 8, i++) d += `l4 ${i % 2 ? 5 : -5}l4 ${i % 2 ? -5 : 5}`; return d; };
  const mouleD = (() => { let d = "M130 42H470V58"; for (const [a, b] of DENTS.slice().reverse()) d += `H${b}V${58 + H}H${a}V58`; return d + "H130Z"; })();
  (window.COUPES = window.COUPES || {}).embossage = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Chauffe des plateaux", "Pressage", "Refroidissement sous pression", "Démoulage"],
    bornes: [0, .26, .5, .74, 1],
    fixes: [.2, .4, .62, .95],
    legende: [["s-plast", "plaque de thermoplastique"], ["s-laiton", "moule"], ["s-outil", "plateaux de la presse"], ["trait:s-chaleur", "résistances chauffantes"]],
    dessin:
      '<rect class="s-outil" x="100" y="168" width="400" height="24"/>'
      + `<path class="s-chaleur a-zb" d="${zig(180)}" opacity="0" style="stroke-width:1.2"/>`
      + '<path class="s-plast a-plaque"/>'
      + '<g class="a-haut"><rect class="s-outil" x="288" y="-60" width="24" height="82"/><rect class="s-outil" x="100" y="22" width="400" height="20"/>'
      + `<path class="s-chaleur a-zh" d="${zig(32)}" opacity="0" style="stroke-width:1.2"/><path class="s-laiton" d="${mouleD}"/></g>`
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M305 144V152"/><path class="s-fleche" d="M305 140.5l-3.5 6h7zM305 155.5l-3.5-6h7z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      // chauffe : les résistances des deux plateaux s'allument, restent allumées pendant le pressage, s'éteignent au refroidissement
      const ch = ph(s, .03, .13) * (1 - ph(s, .52, .66));
      vis(q(".a-zb"), ch); vis(q(".a-zh"), ch);
      // pressage puis remontée du plateau supérieur ; le moule imprime la plaque tant qu'il est dedans
      const dy = 82 * ph(s, .27, .42) * (1 - ph(s, .76, .88));
      q(".a-haut").setAttribute("transform", `translate(0 ${dy.toFixed(2)})`);
      const bas = 58 + H + dy, d = s < .74 ? Math.max(0, Math.min(H, bas - TOP)) : H;
      let p = `M130 168V${TOP}`; for (const [a, b] of DENTS) p += `H${a}V${TOP + d}H${b}V${TOP}`;
      q(".a-plaque").setAttribute("d", p + "H470V168Z");
      vis(q(".a-cote"), ph(s, .9, .93) * fin);
    },
  };
})();
