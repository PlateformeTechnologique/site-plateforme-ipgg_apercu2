/* Écriture directe au laser. 1 la tête balaie la résine, le faisceau focalisé ne s'allume que sur les zones du motif ;
   2 le révélateur dissout la résine insolée (résine positive) ; 3 le motif est ouvert dans la résine, une cote donne sa largeur.
   Pas de masque : le dessin vient du fichier de la tête. */
(() => {
  const Z = [[150, 200], [250, 340], [390, 440]], C = [[120, 150], [200, 250], [340, 390], [440, 480]];
  (window.COUPES = window.COUPES || {}).ecriture = {
    vb: "66 6 468 212",
    duree: 15000,
    etapes: ["Écriture ligne à ligne", "Développement", "Motif ouvert dans la résine"],
    bornes: [0, .5, .78, 1],
    fixes: [.27, .64, .9],
    legende: [["s-res", "résine"], ["s-faisceau", "faisceau focalisé"], ["s-ins", "résine insolée"], ["s-liquide", "révélateur"]],
    dessin:
      '<rect x="120" y="160" width="360" height="22" fill="url(#hach)"/><rect class="s-trait" x="120" y="160" width="360" height="22"/>'
      + C.map(([a, b]) => `<rect class="s-res" x="${a}" y="142" width="${b - a}" height="18"/>`).join("")
      + Z.map(([a, b]) => `<rect class="s-res a-zr" x="${a}" y="142" width="${b - a}" height="18"/>`).join("")
      + '<rect class="s-res a-plein" x="120" y="142" width="360" height="18"/>'
      + Z.map(([a, b]) => `<rect class="s-ins a-ins" x="${a}" y="142" width="0" height="18"/>`).join("")
      + '<rect class="s-liquide a-liq" x="120" y="118" width="360" height="42" opacity="0"/>'
      + '<g class="a-tete" opacity="0"><line class="s-axe" x1="0" y1="14" x2="0" y2="150"/>'
      + '<rect class="s-outil" x="-22" y="18" width="44" height="22"/><path class="s-outil" d="M-22 40H22L10 66H-10Z"/>'
      + '<path class="s-fleche" d="M30 48l10 5-10 5z"/>'
      + '<path class="s-faisceau a-fx" d="M-9 66L0 141L9 66Z"/></g>'
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M250 118v18M340 118v18M254 127H336"/><path class="s-fleche" d="M250 127l8-3.5v7zM340 127l-8-3.5v7z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      // 1. balayage linéaire ; le faisceau n'est allumé que sur les zones du motif
      const p = Math.max(0, Math.min(1, (s - .05) / .4)), x = 126 + 348 * p;
      q(".a-tete").setAttribute("transform", `translate(${x.toFixed(2)} 0)`);
      vis(q(".a-tete"), ph(s, .01, .05) * (1 - ph(s, .45, .5)));
      vis(q(".a-fx"), Z.some(([a, b]) => x >= a && x <= b) ? 1 : 0);
      qa(".a-ins").forEach((el, i) => {
        const [a, b] = Z[i], w = Math.max(0, Math.min(b - a, x - a));
        // 2. le révélateur dissout la résine insolée : elle s'abaisse jusqu'au substrat
        const d = ph(s, .53, .66);
        attr(el, { width: w, y: 142 + 18 * d, height: 18 * (1 - d) });
        vis(el, s < .96 ? 1 : fin);
      });
      qa(".a-zr").forEach(el => vis(el, s < .5 ? 1 : ph(s, .965, 1)));
      vis(q(".a-plein"), s < .5 ? 1 : ph(s, .965, 1));
      vis(q(".a-liq"), .5 * ph(s, .5, .54) * (1 - ph(s, .68, .72)));
      // 3. la cote donne la largeur du motif ouvert
      vis(q(".a-cote"), ph(s, .74, .78) * (1 - ph(s, .93, .96)));
    },
  };
})();
