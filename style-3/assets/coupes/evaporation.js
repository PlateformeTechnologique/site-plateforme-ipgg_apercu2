/* Évaporation sous vide. 1 le creuset chauffe le métal sous la cloche pompée ; 2 le cache s'ouvre, les atomes montent en
   ligne droite et se déposent sous l'échantillon retourné : la couche grandit ; 3 le cache se referme, le chauffage s'arrête,
   la couche reste. */
(() => {
  const N = 20, R = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const atomes = Array.from({ length: N }, () => '<circle class="s-atome" r="2.2"/>').join("");
  (window.COUPES = window.COUPES || {}).evaporation = {
    vb: "66 6 468 212",
    duree: 15000,
    etapes: ["Chauffage du creuset", "Dépôt, cache ouvert", "Cache refermé"],
    bornes: [0, .27, .8, 1],
    fixes: [.2, .55, .92],
    legende: [["s-or", "métal"], ["s-metal", "creuset"], ["trait:s-chaleur", "chauffage"], ["s-atome", "atomes"]],
    dessin:
      '<path class="s-trait" d="M120 206V58Q120 12 166 12H434Q480 12 480 58V206"/>'
      + '<rect class="s-outil" x="480" y="182" width="42" height="16"/><path class="s-fleche" d="M492 190h16M508 190l-7-3.5v7z"/><rect x="478" y="184" width="3" height="12" fill="#fff"/>'
      + '<rect class="s-outil" x="100" y="206" width="400" height="8"/>'
      + '<line class="s-trait" x1="300" y1="12" x2="300" y2="32"/><rect class="s-outil" x="232" y="32" width="136" height="8"/>'
      + '<rect x="240" y="40" width="120" height="10" fill="url(#hach)"/><rect class="s-trait" x="240" y="40" width="120" height="10"/>'
      + '<rect class="s-or a-couche" x="240" y="50" width="120" height="0"/>'
      + '<g class="a-cone" opacity="0"><path class="s-trait leger" d="M286 168L240 52M314 168L360 52"/></g>'
      + '<path class="s-trait" d="M270 206V190M330 206V190"/>'
      + '<path class="s-metal" d="M262 176L276 192H324L338 176Z"/><path class="s-or" d="M266 176Q300 164 334 176Z"/>'
      + '<g class="a-chaud" opacity="0"><path class="s-chaleur" d="M250 192q-5-6 0-12t0-12M350 192q5-6 0-12t0-12"/></g>'
      + `<g class="a-atomes" opacity="0">${atomes}</g>`
      + '<rect class="s-outil a-cache" x="256" y="156" width="88" height="6"/>',
    rendre(svg, s, t, { ph, vis, attr }) {
      const q = c => svg.querySelector(c);
      const fin = 1 - ph(s, .965, 1);
      const chauf = ph(s, .02, .12) * (1 - ph(s, .88, .93));
      vis(q(".a-chaud"), chauf * (.75 + .25 * Math.sin(t * .006)));
      const ouv = ph(s, .27, .33) * (1 - ph(s, .8, .86));
      q(".a-cache").setAttribute("transform", `translate(${(100 * ouv).toFixed(2)} 0)`);
      vis(q(".a-cone"), ouv > .8 ? 1 : 0);
      const th = 8 * ph(s, .34, .79);
      attr(q(".a-couche"), { height: th });
      vis(q(".a-couche"), th > .3 ? fin : 0);
      vis(q(".a-atomes"), ouv > .8 ? 1 : 0);
      const y1 = 50 + th;
      q(".a-atomes").querySelectorAll("circle").forEach((c, i) => {
        const f = ((t / 1500) + i / N) % 1, x0 = 300 + (R(i) - .5) * 24, x1 = 244 + R(i + 40) * 112;
        attr(c, { cx: x0 + (x1 - x0) * f, cy: 168 + (y1 - 168) * f });
      });
    },
  };
})();
