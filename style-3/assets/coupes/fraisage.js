/* Micro-fraisage, en coupe longitudinale. 1 la fraise tourne sur son axe et plonge dans le laiton ; 2 elle avance et évide la
   poche, les copeaux sont projetés puis retombent ; 3 la fraise remonte, la broche s'arrête, la poche apparaît avec sa
   cote de profondeur (le futur canal du moule). */
(() => {
  const XL = 115, YS = 140, FOND = 174, REPOS = 112, X0 = 130, X1 = 330, R = 15;
  const flutes = [0, 1, 2, 3, 4, 5, 6].map(k => `<path class="s-trait fin" d="M-15 ${-50 + 12 * k}L15 ${-59 + 12 * k}"/>`).join("");
  const copeaux = [0, 1, 2, 3, 4, 5, 6, 7].map(() => '<path class="s-laiton a-cop" opacity="0" d="M-6 2.5C-5 -3.5 3.5 -5 6 0C3.5 1 0 5 -6 2.5Z"/>').join("");
  const VX = [88, 70, 100, 78, 92, 66, 84, 74], VY = [66, 80, 58, 72, 62, 76, 70, 60];
  (window.COUPES = window.COUPES || {}).fraisage = {
    vb: "0 0 470 212",
    duree: 16000,
    etapes: ["Plongée de la fraise", "Passe d'évidement", "Poche usinée"],
    bornes: [0, .22, .62, 1],
    fixes: [.19, .42, .93],
    legende: [["s-laiton", "laiton"], ["s-outil", "fraise"]],
    dessin:
      '<defs><clipPath id="fr-clip"><rect x="-15" y="-38" width="30" height="38"/></clipPath></defs>'
      + '<g class="a-tout">'
      + '<rect class="s-metal" x="14" y="200" width="442" height="10"/>'
      + '<path class="s-laiton a-bloc"/><path class="a-croise" fill="url(#croise)" stroke="none"/>'
      + '<g class="a-cote" opacity="0"><path class="s-trait leger" stroke-dasharray="3 3" d="M212 140H248"/><path class="s-trait fin" d="M230 147V167"/>'
      + '<path class="s-fleche" d="M230 141l-3.5 7h7zM230 173l-3.5-7h7z"/></g>'
      + '<g class="a-outil">'
      + '<rect class="s-outil" x="-15" y="-38" width="30" height="38"/>'
      + `<g clip-path="url(#fr-clip)"><g class="a-fl">${flutes}</g></g>`
      + '<rect class="s-outil" x="-22" y="-58" width="44" height="20"/>'
      + '<path class="s-metal" d="M-34 -88H34V-70L24 -58H-24L-34 -70Z"/>'
      + '<line class="s-axe" x1="0" y1="-108" x2="0" y2="8"/>'
      + '<g class="a-rot"><ellipse class="s-rot" cx="0" cy="-98" rx="40" ry="6"/><path class="s-rotp" d="M40 -98l-5 -6 -2 7z"/></g>'
      + '</g>'
      + copeaux
      + '</g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c), qa = c => svg.querySelectorAll(c);
      const fin = 1 - ph(s, .965, 1);
      vis(q(".a-tout"), ph(s, 0, .025) * fin);
      const plong = ph(s, .05, .2), avance = ph(s, .24, .55), retrait = ph(s, .6, .74);
      const bout = REPOS + (FOND - REPOS) * (plong - retrait), xt = X0 + (X1 - X0) * avance;
      const d = Math.max(YS, REPOS + (FOND - REPOS) * plong), xr = xt + R;
      const p = `M30 ${YS}H${XL}V${d.toFixed(2)}H${xr.toFixed(2)}V${YS}H440V200H30Z`;
      q(".a-bloc").setAttribute("d", p); q(".a-croise").setAttribute("d", p);
      q(".a-outil").setAttribute("transform", `translate(${xt.toFixed(2)} ${bout.toFixed(2)})`);
      // la broche tourne jusqu'au retrait ; les rainures hélicoïdales défilent le long de l'axe
      const a = Math.min(s, .76) * 16000;
      q(".a-fl").setAttribute("transform", `translate(0 ${((a * .03) % 12).toFixed(2)})`);
      q(".s-rot").style.strokeDashoffset = -(a * .04) % 1000;
      vis(q(".a-rot"), 1 - ph(s, .74, .78));
      // copeaux : lancés depuis l'avant de la fraise, retombent sur la face du bloc, puis sont évacués
      const Pb = .05;
      qa(".a-cop").forEach((c, i) => {
        const u = ((s / Pb) + i / 8) % 1, sl = s - u * Pb;
        if (sl < .26 || sl > .56) return vis(c, 0);
        const ox = X0 + (X1 - X0) * ph(sl, .24, .55) + R + 3, uu = Math.min(u, .55), g = (VY[i] * .55 - 4) / .3025;
        const y = u < .55 ? YS - VY[i] * u + g * u * u : YS - 4;
        c.setAttribute("transform", `translate(${(ox + VX[i] * uu).toFixed(2)} ${y.toFixed(2)}) rotate(${(400 * uu).toFixed(1)})`);
        vis(c, 1 - ph(u, .78, 1));
      });
      vis(q(".a-cote"), ph(s, .82, .87));
    },
  };
})();
