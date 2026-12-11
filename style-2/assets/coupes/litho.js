/* Photolithographie, en coupe. 1 la goutte tombe et s'étale à la tournette, l'excès est éjecté ; 2 le masque descend,
   la lumière passe par ses ouvertures ; 3 le masque remonte, le révélateur dissout la résine restée à l'ombre, la cote
   apparaît ; 4 le PDMS est coulé sur le moule et remplit les creux, puis il est démoulé avec l'empreinte du motif. Scène modèle. */
(() => {
  const OUV = [[180, 230], [330, 400]], OMBRE = [[120, 180], [230, 330], [400, 480]];
  const ch = OMBRE.map(([a, b]) => `<rect class="s-mas" x="${a}" y="96" width="${b - a}" height="5"/>`).join("");
  const rayons = [150, 205, 260, 300, 365, 440].map(x => `<line class="s-uv" x1="${x}" y1="24" x2="${x}" y2="80"/><path class="s-uvp" d="M${x - 4} 76h8l-4 7z"/>`).join("");
  (window.COUPES = window.COUPES || {}).litho = {
    vb: "66 6 468 212",
    duree: 16000,
    etapes: ["Enrésinement à la tournette", "Insolation à travers le masque", "Développement (résine négative)", "Moulage du PDMS"],
    bornes: [0, .235, .475, .715, 1],
    fixes: [.2, .44, .69, .93],
    legende: [["s-res", "résine"], ["s-ins", "résine insolée"], ["s-mas", "masque : chrome sur verre"], ["s-pdms", "PDMS"]],
    dessin:
      '<g class="a-mandrin"><line class="s-axe" x1="300" y1="12" x2="300" y2="214"/>'
      + '<rect class="s-trait" x="266" y="164" width="68" height="10"/><rect class="s-trait" x="292" y="174" width="16" height="32"/></g>'
      + '<g class="a-rot" opacity="0"><ellipse class="s-rot" cx="300" cy="190" rx="58" ry="9"/><path class="s-rotp" d="M358 186l-5 9 9-2z"/></g>'
      + '<rect x="120" y="150" width="360" height="14" fill="url(#hach)"/><rect class="s-trait" x="120" y="150" width="360" height="14"/>'
      + '<g class="a-pdms" opacity="0"><line class="s-coulee" x1="300" y1="12" x2="300" y2="150"/><path class="s-pdms"/></g>'
      + '<rect class="s-res a-res" x="120" y="126" width="360" height="24"/>'
      + '<path class="s-res a-goutte" opacity="0"/><g class="a-gicle" opacity="0"><circle class="s-res" r="3"/><circle class="s-res" r="2.4"/><circle class="s-res" r="3"/><circle class="s-res" r="2.4"/></g>'
      + `<g class="a-dev" opacity="0">${OMBRE.map(([a, b]) => `<rect class="s-res" x="${a}" y="126" width="${b - a}" height="24"/>`).join("")}</g>`
      + OUV.map(([a, b]) => `<rect class="s-ins a-ins" x="${a}" y="126" width="${b - a}" height="24"/>`).join("")
      + `<g class="a-masque"><rect class="s-verre" x="120" y="84" width="360" height="12"/>${ch}</g>`
      + `<g class="a-uv">${rayons}<line class="s-uv fin" x1="205" y1="101" x2="205" y2="126"/><line class="s-uv fin" x1="365" y1="101" x2="365" y2="126"/></g>`
      + '<g class="a-cote" opacity="0"><path class="s-trait fin" d="M404 126h24M404 150h24M418 131v14"/><path class="s-fleche" d="M418 127l-3.5 7h7zM418 149l-3.5-7h7z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      vis(q(".a-mandrin"), ph(s, 0, .02) * (1 - ph(s, .225, .245)));
      // 1. la goutte, l'étalement, la rotation, l'éjection de l'excès
      const chute = ph(s, .03, .085), y = 22 + 96 * chute * chute, g = q(".a-goutte");
      g.setAttribute("d", `M300 ${y - 13}C304 ${y - 5} 308 ${y} 308 ${y + 4}A8 8 0 0 1 292 ${y + 4}C292 ${y} 296 ${y - 5} 300 ${y - 13}Z`);
      vis(g, s > .03 && s < .088 ? 1 : 0);
      const p = ph(s, .088, .19), W = 48 + 312 * p, H = 30 - 6 * p;
      attr(q(".a-res"), { x: 300 - W / 2, width: W, y: 150 - H, height: H });
      vis(q(".a-res"), s >= .085 && s < .54 ? 1 : 0);
      vis(q(".a-rot"), ph(s, .08, .1) * (1 - ph(s, .2, .225)));
      q(".s-rot").style.strokeDashoffset = (-t * .05) % 1000;
      const gi = ph(s, .15, .215), gc = q(".a-gicle");
      vis(gc, gi > 0 && gi < 1 ? 1 - gi * .6 : 0);
      gc.querySelectorAll("circle").forEach((c, i) => {
        const k = i < 2 ? -1 : 1, dx = (i % 2 ? 30 : 58) * gi, dy = (i % 2 ? 9 : -4) * gi + 24 * gi * gi;
        attr(c, { cx: 300 + k * (180 + dx), cy: 128 - (i % 2 ? 4 : 10) + dy });
      });
      // 2. le masque descend, la lumière passe, la résine s'insole
      const desc = ph(s, .24, .3), mont = ph(s, .48, .53);
      q(".a-masque").setAttribute("transform", `translate(0 ${-150 * (1 - desc) - 150 * mont})`);
      vis(q(".a-masque"), s > .235 && s < .535 ? 1 : 0);
      vis(q(".a-uv"), ph(s, .31, .33) * (1 - ph(s, .43, .45)));
      qa(".a-uv .s-uv").forEach(l => l.style.strokeDashoffset = 12 - (t * .03) % 12);
      qa(".a-ins").forEach(el => vis(el, ph(s, .33, .43) * fin));
      // 3. le révélateur dissout la résine restée à l'ombre ; la cote donne la hauteur du motif
      const d = ph(s, .55, .65);
      vis(q(".a-dev"), s >= .54 && d < 1 ? 1 : 0);
      qa(".a-dev rect").forEach(el => attr(el, { y: 126 + 24 * d, height: 24 * (1 - d) }));
      vis(q(".a-cote"), ph(s, .655, .68) * (1 - ph(s, .71, .73)));
      // 4. le PDMS est coulé jusqu'à couvrir le moule, puis démoulé avec l'empreinte en creux
      const c = ph(s, .735, .83), Y = 150 - 56 * c, n = Math.max(126, Y);
      q(".s-pdms").setAttribute("d", `M120 150H180V${n}H230V150H330V${n}H400V150H480V${Y}H120Z`);
      vis(q(".s-coulee"), s > .725 && s < .84 ? 1 : 0);
      q(".s-coulee").setAttribute("y2", Y);
      q(".s-pdms").setAttribute("transform", `translate(0 ${-58 * ph(s, .87, .93)})`);
      vis(q(".a-pdms"), s > .73 ? fin : 0);
    },
  };
})();
