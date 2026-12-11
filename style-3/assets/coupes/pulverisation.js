/* Pulvérisation cathodique magnétron. 1 le plasma d'argon s'allume devant la cible, piégé sous les aimants ; 2 les ions
   frappent la cible, qui se creuse, et arrachent des atomes ; 3 les atomes traversent l'enceinte et se déposent sur le
   substrat tournant : la couche grandit. */
(() => {
  const NI = 12, NA = 18, R = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const ions = Array.from({ length: NI }, () => '<circle class="s-trait fin" r="2.6" style="fill:#fff"/>').join("");
  const atomes = Array.from({ length: NA }, () => '<circle class="s-atome" r="2.2"/>').join("");
  (window.COUPES = window.COUPES || {}).pulverisation = {
    vb: "66 6 468 212",
    duree: 15000,
    etapes: ["Plasma d'argon", "Pulvérisation de la cible", "Dépôt sur le substrat"],
    bornes: [0, .26, .55, 1],
    fixes: [.2, .45, .85],
    legende: [["s-metal", "cible"], ["s-plasma", "plasma"], ["s-trait", "ion d'argon"], ["s-atome", "atomes arrachés"]],
    dessin:
      '<path class="s-trait" d="M120 210V30Q120 12 138 12H462Q480 12 480 30V210"/>'
      + '<rect class="s-outil" x="100" y="210" width="400" height="6"/>'
      + '<line class="s-axe" x1="300" y1="70" x2="300" y2="216"/>'
      + '<rect class="s-outil" x="200" y="16" width="200" height="5"/>'
      + '<rect class="s-outil" x="208" y="21" width="24" height="17"/><rect class="s-mas" x="288" y="21" width="24" height="17"/><rect class="s-outil" x="368" y="21" width="24" height="17"/>'
      + '<path class="s-metal a-cible" d=""/>'
      + '<path class="s-trait leger" style="stroke-dasharray:3 3" d="M220 54C220 90 300 90 300 54M232 54C232 78 288 78 288 54M300 54C300 90 380 90 380 54M312 54C312 78 368 78 368 54"/>'
      + '<g class="a-plasma" opacity="0"><ellipse class="s-plasma" cx="260" cy="64" rx="34" ry="10"/><ellipse class="s-plasma" cx="340" cy="64" rx="34" ry="10"/></g>'
      + `<g class="a-ions" opacity="0">${ions}</g>`
      + `<g class="a-atomes" opacity="0">${atomes}</g>`
      + '<rect x="200" y="184" width="200" height="10" fill="url(#hach)"/><rect class="s-trait" x="200" y="184" width="200" height="10"/>'
      + '<rect class="s-metal a-couche" x="200" y="184" width="200" height="0"/>'
      + '<rect class="s-outil" x="190" y="194" width="220" height="8"/><rect class="s-outil" x="296" y="202" width="8" height="8"/>'
      + '<g class="a-rot"><ellipse class="s-rot" cx="300" cy="206" rx="40" ry="3.5"/><path class="s-rotp" d="M340 203.5l-5 5.5 9-.5z"/></g>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c);
      const fin = 1 - ph(s, .965, 1);
      const on = ph(s, .02, .12) * (1 - ph(s, .9, .95));
      vis(q(".a-plasma"), on * (.85 + .15 * Math.sin(t * .008)));
      vis(q(".a-ions"), on * ph(s, .17, .22));
      vis(q(".a-rot"), ph(s, .3, .35) * (1 - ph(s, .92, .96)));
      q(".s-rot").style.strokeDashoffset = (-t * .04) % 1000;
      const cr = 5 * ph(s, .27, .9) * fin, pit = c => `L${c + 12} 52L${c + 4} ${52 - cr}H${c - 4}L${c - 12} 52`;
      q(".a-cible").setAttribute("d", `M190 40H410V52H352${pit(340).replace("L352 52", "")}H272${pit(260).replace("L272 52", "")}H190Z`);
      // les ions accélérés vers la cible
      q(".a-ions").querySelectorAll("circle").forEach((c, i) => {
        const f = ((t / 800) + i / NI) % 1, cx = (i % 2 ? 340 : 260) + (R(i + 5) - .5) * 36;
        attr(c, { cx, cy: 74 - 21 * f * f });
      });
      // les atomes arrachés, droit jusqu'au substrat
      const em = ph(s, .27, .3) * (1 - ph(s, .9, .94)), th = 8 * ph(s, .5, .88) * fin, y1 = 184 - th;
      vis(q(".a-atomes"), em);
      q(".a-atomes").querySelectorAll("circle").forEach((c, i) => {
        const f = ((t / 1700) + i / NA) % 1, x0 = (i % 2 ? 340 : 260) + (R(i) - .5) * 20, x1 = 206 + R(i + 40) * 188;
        attr(c, { cx: x0 + (x1 - x0) * f, cy: 54 + (y1 - 54) * f });
      });
      attr(q(".a-couche"), { y: 184 - th, height: th });
      vis(q(".a-couche"), th > .3 ? 1 : 0);
    },
  };
})();
