/* Angle de contact, vu de côté comme par la caméra. 1 l'aiguille forme une goutte pendante ; 2 elle la descend jusqu'au contact,
   la goutte reste sur l'échantillon, l'aiguille remonte ; 3 la goutte s'étale à volume constant jusqu'à son angle d'équilibre ;
   4 on trace la tangente au point triple et l'arc de l'angle, des deux côtés. */
(() => {
  const R0 = 46, YS = 150, X = 235, TH = 100 * Math.PI / 180, V = 4 / 3 * Math.PI * R0 ** 3, A40 = 40 * Math.PI / 180;
  const f = n => (+n).toFixed(2);
  (window.COUPES = window.COUPES || {}).goniometre = {
    vb: "0 0 470 212",
    duree: 16000,
    etapes: ["Formation de la goutte", "Dépose sur l'échantillon", "Étalement", "Mesure de l'angle"],
    bornes: [0, .2, .44, .64, 1],
    fixes: [.17, .35, .6, .9],
    legende: [["s-liquide", "goutte"], ["s-outil", "aiguille"], ["trait:s-trait fin", "tangente et angle"]],
    dessin:
      '<g class="a-tout">'
      + '<rect class="s-metal" x="24" y="190" width="422" height="12"/>'
      + `<rect fill="url(#hach)" x="40" y="${YS}" width="390" height="40"/><rect class="s-trait" x="40" y="${YS}" width="390" height="40"/>`
      + '<path class="s-liquide a-goutte"/><path class="s-liquide a-colf" stroke="none"/><path class="s-trait fin a-col"/>'
      + '<path class="s-outil a-aig"/>'
      + '<g class="a-mes" opacity="0"><path class="s-trait fin a-tg"/><path class="s-trait fin a-arc"/></g>'
      + '</g>',
    rendre(svg, s, t, { ph, vis }) {
      const q = c => svg.querySelector(c);
      const fin = 1 - ph(s, .965, 1);
      vis(q(".a-tout"), ph(s, 0, .025) * fin);
      const r = R0 * Math.cbrt(.03 + .97 * ph(s, .02, .19));
      const touche = YS - 2 * R0 + 4, desc = ph(s, .22, .31), mont = ph(s, .33, .43), etale = ph(s, .44, .62);
      const ytip = 30 + (touche - 30) * (desc - mont);
      const apres = s >= .31;
      // la goutte : sphère pendue à l'aiguille, puis calotte sphérique de même volume qui s'ouvre jusqu'à l'angle d'équilibre
      let rad, yc, a = 0, qq = Math.PI - 0.002;
      if (!apres) { rad = r; yc = ytip + r - 4; q(".a-goutte").setAttribute("d", `M${X} ${f(yc - rad)}A${f(rad)} ${f(rad)} 0 1 1 ${X} ${f(yc + rad)}A${f(rad)} ${f(rad)} 0 1 1 ${X} ${f(yc - rad)}Z`); }
      else {
        qq = Math.PI - (Math.PI - TH) * etale - .002; const c = Math.cos(qq);
        rad = Math.cbrt(3 * V / (Math.PI * (2 - 3 * c + c ** 3))); a = rad * Math.sin(qq); yc = YS + rad * c;
        q(".a-goutte").setAttribute("d", `M${f(X - a)} ${YS}A${f(rad)} ${f(rad)} 0 ${qq > Math.PI / 2 ? 1 : 0} 1 ${f(X + a)} ${YS}Z`);
      }
      // le col entre l'aiguille et la goutte, jusqu'à la rupture
      const g = (yc - rad) - ytip, col = s < .45 && g > 1 && g < 22, cw = Math.max(.6, 3 * (1 - g / 22) + .6), yh = yc - rad + 3, ym = (ytip + yh) / 2;
      const flanc = `M${f(X + 3)} ${f(ytip)}Q${f(X + cw)} ${f(ym)} ${f(X + 7)} ${f(yh)}`, flanc2 = `M${f(X - 3)} ${f(ytip)}Q${f(X - cw)} ${f(ym)} ${f(X - 7)} ${f(yh)}`;
      q(".a-colf").setAttribute("d", col ? `${flanc}L${f(X - 7)} ${f(yh)}Q${f(X - cw)} ${f(ym)} ${f(X - 3)} ${f(ytip)}Z` : "");
      q(".a-col").setAttribute("d", col ? flanc + flanc2 : "");
      q(".a-aig").setAttribute("d", `M${X - 5} ${f(ytip - 130)}H${X + 5}V${f(ytip - 6)}L${X + 3} ${f(ytip)}H${X - 3}L${X - 5} ${f(ytip - 6)}Z`);
      // la mesure : tangente au point triple, arc de l'angle
      const tg = ph(s, .66, .74), ar = ph(s, .74, .82), L = 46, B = 8, ra = 22, ct = Math.cos(TH), st = Math.sin(TH);
      vis(q(".a-mes"), tg > 0 ? 1 : 0);
      let dt = "", da = "";
      for (const k of [-1, 1]) {
        const px = X + k * a, dx = -k * ct, dy = -st, p = TH * ar, cx = Math.cos(p), cy = Math.sin(p);
        dt += `M${f(px - dx * B)} ${f(YS - dy * B)}L${f(px + dx * L * tg)} ${f(YS + dy * L * tg)}`;
        if (ar > 0) da += `M${f(px - k * ra)} ${YS}A${ra} ${ra} 0 0 ${k > 0 ? 1 : 0} ${f(px - k * ra * cx)} ${f(YS - ra * cy)}`;
      }
      q(".a-tg").setAttribute("d", s >= .66 ? dt : ""); q(".a-arc").setAttribute("d", da);
    },
  };
})();
