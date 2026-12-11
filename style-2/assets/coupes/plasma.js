/* Collage au plasma, en coupe en travers du canal. 1 le bloc de PDMS (canal vers le haut) et la lame de verre sont sous
   plasma : leurs faces s'activent ; 2 le bloc, retourné (canal vers le bas), descend au-dessus de la lame jusqu'au contact ;
   3 pressé, il se lie à la lame depuis le bord du canal vers l'extérieur : le verre ferme le canal. */
(() => {
  (window.COUPES = window.COUPES || {}).plasma = {
    vb: "66 10 468 192",
    duree: 14000,
    etapes: ["Activation au plasma", "Mise en contact", "Collage sur la lame"],
    bornes: [0, .36, .62, 1],
    fixes: [.26, .54, .9],
    legende: [["s-pdms", "PDMS"], ["s-verre", "lame de verre"], ["s-plasma", "plasma d'oxygène"], ["trait:s-uv", "surface activée"]],
    dessin:
      '<g class="a-ench"><rect class="s-trait leger" x="74" y="14" width="452" height="182"/><rect class="s-plasma a-pl" x="76" y="34" width="448" height="144" opacity="0"/>'
      + '<rect class="s-outil" x="76" y="24" width="448" height="10"/></g>'
      + '<rect class="s-outil" x="76" y="178" width="448" height="10"/>'
      + '<g class="a-verre"><rect class="s-verre" x="300" y="168" width="200" height="10"/><path class="s-uv fin a-uv" d="M300 164.5H500" opacity="0"/></g>'
      + '<g class="a-bloc1"><path class="s-pdms" d="M100 178V122H160V138H190V122H250V178Z"/><path class="s-uv fin a-uv" d="M100 118.5H157V134.5H193V118.5H250" opacity="0"/></g>'
      + '<g class="a-bloc2" opacity="0"><path class="s-pdms" d="M325 168H385V152H415V168H475V112H325Z"/><path class="s-uv fin a-uv2" d="M325 171.5H382V155.5H418V171.5H475" opacity="0"/></g>'
      + '<g class="a-presse" opacity="0"><path class="s-trait" d="M400 66V94"/><path class="s-fleche" d="M400 102l-5-9h10z"/></g>'
      + '<rect class="s-ins a-lien" x="385" y="166" width="0" height="4" opacity="0"/><rect class="s-ins a-lien" x="415" y="166" width="0" height="4" opacity="0"/>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1), ent = ph(s, 0, .03);
      // 1. le plasma s'allume entre les électrodes, les faces s'activent
      vis(q(".a-ench"), ent * (1 - ph(s, .36, .4)));
      vis(q(".a-pl"), ph(s, .07, .12) * (1 - ph(s, .31, .34)));
      const act = ph(s, .12, .26) * (1 - ph(s, .6, .66)) * fin;
      qa(".a-uv").forEach(u => vis(u, act));
      vis(q(".a-uv2"), act);
      // 2. le bloc retourné apparaît au-dessus de la lame, puis descend jusqu'au contact
      const desc = ph(s, .46, .6);
      q(".a-bloc2").setAttribute("transform", `translate(0 ${(-50 * (1 - desc)).toFixed(2)})`);
      vis(q(".a-bloc2"), ph(s, .36, .4) * fin);
      vis(q(".a-bloc1"), ent * (1 - ph(s, .36, .4)));
      vis(q(".a-verre"), fin);
      // 3. pressé, il se lie à la lame depuis le bord du canal vers l'extérieur
      vis(q(".a-presse"), ph(s, .64, .68) * (1 - ph(s, .82, .86)) * fin);
      const b = ph(s, .68, .8), L = qa(".a-lien");
      attr(L[0], { x: 385 - 60 * b, width: 60 * b }); attr(L[1], { x: 415, width: 60 * b });
      L.forEach(l => vis(l, b > 0 ? fin : 0));
    },
  };
})();
