/* Découpe laser d'une plaque d'acrylique, en coupe perpendiculaire à la saignée. 1 la tête focalise le faisceau et perce une
   première saignée sur toute l'épaisseur ; 2 la tête se déplace, puis coupe la seconde saignée ; 3 la tête s'écarte, la
   pièce entre les deux saignées est retirée vers le haut. */
(() => {
  const TOP = 134, EP = 34, B = TOP + EP, K1 = 150, K2 = 320, W = 3, L = 30, R = 440, MONTE = 46;
  const lames = Array.from({ length: 12 }, (_, k) => `<rect class="s-metal" x="${38 + 34 * k}" y="${B}" width="5" height="20"/>`).join("");
  (window.COUPES = window.COUPES || {}).laser = {
    vb: "0 0 470 212",
    duree: 16000,
    etapes: ["Première saignée", "Seconde saignée", "Pièce dégagée"],
    bornes: [0, .3, .64, 1],
    fixes: [.2, .56, .93],
    legende: [["s-plast", "plaque de PMMA"], ["s-faisceau", "faisceau laser"], ["s-verre", "lentille"]],
    dessin:
      '<g class="a-tout">'
      + `<rect class="s-metal" x="14" y="${B + 20}" width="442" height="10"/>${lames}`
      + '<path class="s-plast a-plaque"/><path fill="url(#hach)" stroke="none" class="a-hach"/>'
      + `<g class="a-piece" opacity="0"><rect class="s-plast" x="${K1 + W}" y="${TOP}" width="${K2 - K1 - 2 * W}" height="${EP}"/><rect fill="url(#hach)" stroke="none" x="${K1 + W}" y="${TOP}" width="${K2 - K1 - 2 * W}" height="${EP}"/></g>`
      + '<g class="a-tete">'
      + '<path class="s-outil" d="M-34 -112H34V-72L10 -26V-14H-10V-26L-34 -72Z"/>'
      + '<path class="s-verre" d="M-22 -92Q0 -104 22 -92Q0 -80 -22 -92Z"/>'
      + '<path class="s-faisceau a-faisceau" opacity="0"/>'
      + '</g></g>',
    rendre(svg, s, t, { ph, vis }) {
      const q = c => svg.querySelector(c);
      const fin = 1 - ph(s, .965, 1);
      vis(q(".a-tout"), ph(s, 0, .025) * fin);
      const arrive = ph(s, 0, .05), d1 = ph(s, .09, .24), depl = ph(s, .31, .42), d2 = ph(s, .47, .58), ecarte = ph(s, .66, .72), monte = ph(s, .76, .88);
      const D1 = EP * d1, D2 = EP * d2, y1 = TOP + D1, y2 = TOP + D2;
      // la plaque, percée de deux saignées de largeur fixe ; une fois la pièce montée, il n'en reste que les deux chutes
      const p = monte > 0
        ? `M${L} ${TOP}H${K1 - W}V${B}H${L}ZM${K2 + W} ${TOP}H${R}V${B}H${K2 + W}Z`
        : `M${L} ${TOP}H${K1 - W}V${y1.toFixed(2)}H${K1 + W}V${TOP}H${K2 - W}V${y2.toFixed(2)}H${K2 + W}V${TOP}H${R}V${B}H${L}Z`;
      q(".a-plaque").setAttribute("d", p); q(".a-hach").setAttribute("d", p);
      vis(q(".a-piece"), monte > 0 ? 1 : 0);
      q(".a-piece").setAttribute("transform", `translate(0 ${(-MONTE * monte).toFixed(2)})`);
      // la tête : au-dessus de la première saignée, puis de la seconde, puis écartée
      const hx = 60 + (K1 - 60) * arrive + (K2 - K1) * depl + (405 - K2) * ecarte;
      q(".a-tete").setAttribute("transform", `translate(${hx.toFixed(2)} ${TOP})`);
      // le faisceau : cône focalisé sur la surface, puis trait fin dans la saignée, qui traverse la plaque quand elle est percée
      const on = Math.max(ph(s, .06, .075) * (1 - ph(s, .25, .265)), ph(s, .45, .465) * (1 - ph(s, .59, .605)));
      const D = s < .44 ? D1 : D2, bas = D >= EP - .01 ? EP + 20 : D, w = 1.2 + Math.min(D, EP) * .09;
      q(".a-faisceau").setAttribute("d", `M-20 -88H20L1.2 0L${w.toFixed(2)} ${(bas + .01).toFixed(2)}H${(-w).toFixed(2)}L-1.2 0Z`);
      vis(q(".a-faisceau"), on);
    },
  };
})();
