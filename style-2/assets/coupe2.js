/* Style 2 : le moteur des coupes (07/12/2026). Mêmes scènes que le style 3 (style3/coupes/, copiées à la construction),
   couleurs du style 2, traits droits, lancement au clic.
   Le moteur des coupes animées du style 3. Chaque procédé est une scène, dans style3/coupes/<nom>.js, qui s'enregistre :
     COUPES.nom = {
       vb: "x y l h",                      viewBox du dessin (environ 470 × 210 ; la vignette fait 370 px de large)
       dessin: "<g>…</g>",                 le balisage SVG fixe, avec des classes « a-… » pour ce que rendre() anime
       etapes: ["…", "…"],                 deux à quatre temps, nommés court (« Insolation à travers le masque »)
       bornes: [0, .3, .6, 1],             début de chaque temps dans le cycle, puis 1
       duree: 16000,                       durée du cycle en ms
       fixes: [.2, .5, .9],                un instant par temps, pour les vues fixes (mouvement réduit)
       legende: [["s-res", "résine"], ["trait:s-uv", "lumière UV"], ["hach", "substrat"]],
       rendre(svg, s, t, outils) { … }      s : position dans le cycle (0 à 1), t : temps en ms (pour les défilements)
     };
   Les fichiers de scène se chargent AVANT coupe.js et commencent par « (window.COUPES = window.COUPES || {}).nom = {…} ».
   Le HTML ne porte que <figure class="coupe anim" data-scene="nom"> et sa légende pour lecteur d'écran.
   « ?s=0.4 » dans l'adresse fige toutes les coupes à cet instant (relecture, captures).
   Sur le site, une coupe joue un seul cycle quand elle entre dans l'écran, s'arrête sur le résultat, et propose
   « Rejouer » (29/11/2026). Avec « réduire les animations », les temps s'affichent côte à côte, sans mouvement. */
window.COUPES = window.COUPES || {};
(() => {
  const ez = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const outils = {
    ez,
    ph: (s, a, b) => ez((s - a) / (b - a)),                       // 0 avant a, 1 après b, adouci entre les deux
    vis: (el, o) => el && el.setAttribute("opacity", Math.max(0, Math.min(1, o)).toFixed(3)),
    attr: (el, o) => { if (el) for (const k in o) el.setAttribute(k, typeof o[k] === "number" ? +o[k].toFixed(2) : o[k]); },
  };
  // motifs partagés : hachures à 45° (silicium, substrat), hachures croisées (métal massif), pointillé (poudre, plasma)
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + '<pattern id="hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#1c2025" stroke-width="1"/></pattern>'
    + '<pattern id="hach-inv" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#1c2025" stroke-width="1"/></pattern>'
    + '<pattern id="croise" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6M0 0H6" stroke="#1c2025" stroke-width=".8"/></pattern>'
    + '<pattern id="points" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r=".8" fill="#1c2025"/></pattern>'
    + '</defs></svg>';

  function pastille([cl, txt]) {
    if (cl === "hach") return `<li><i class="l-sub"></i>${txt}</li>`;
    const trait = cl.startsWith("trait:"), c = trait ? cl.slice(6) : cl;
    const forme = trait ? `<line class="${c}" x1="1" y1="5" x2="19" y2="5" style="stroke-dasharray:none"/>` : `<rect class="${c}" x=".6" y=".6" width="18.8" height="8.8"/>`;
    return `<li><svg class="pastille" viewBox="0 0 20 10" aria-hidden="true">${forme}</svg>${txt}</li>`;
  }

  function monter(fig) {
    const sc = COUPES[fig.dataset.scene];
    if (!sc) return;
    const cap = fig.querySelector("figcaption");
    fig.insertAdjacentHTML("afterbegin", `<div class="cadre-anim"><svg viewBox="${sc.vb}" aria-hidden="true"><g class="peint">${sc.dessin}</g></svg>`
      + `<div class="pas" aria-hidden="true" style="grid-template-columns:repeat(${sc.etapes.length},1fr)">${sc.etapes.map(t => `<i data-t="${t}"></i>`).join("")}</div>`
      + `<p class="etape" aria-hidden="true"></p></div><ul class="legende">${sc.legende.map(pastille).join("")}</ul>`);
    if (cap) fig.append(cap);
    const svg = fig.querySelector("svg"), pas = [...fig.querySelectorAll(".pas i")], etape = fig.querySelector(".etape"), B = sc.bornes, n = sc.etapes.length;
    let courante = -1;
    const etapes = s => {
      pas.forEach((el, i) => el.style.setProperty("--p", Math.min(1, Math.max(0, (s - B[i]) / (B[i + 1] - B[i]))).toFixed(3)));
      const i = Math.max(0, B.findIndex((b, k) => s >= b && s < B[k + 1]));
      if (i !== courante) { courante = i; etape.innerHTML = `<span>${i + 1} / ${n}</span>${sc.etapes[i]}`; }
    };

    const fige = new URLSearchParams(location.search).get("s");
    if (fige !== null) { sc.rendre(svg, +fige, 3000, outils); etapes(+fige); return; }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fig.classList.add("fixe");
      const cadre = fig.querySelector(".cadre-anim");
      sc.fixes.forEach((s, i) => {
        const v = document.createElement("div"); v.className = "vue";
        const c = svg.cloneNode(true); sc.rendre(c, s, 0, outils); v.append(c);
        const p = document.createElement("p"); p.innerHTML = `<span>${i + 1}</span>${sc.etapes[i]}`; v.append(p); cadre.append(v);
      });
      svg.remove(); fig.querySelector(".pas").remove(); etape.remove();
      return;
    }

    // Un cycle quand la coupe entre dans l'écran, puis arrêt sur le résultat (le dernier instant de « fixes »).
    // Pas de mouvement permanent : « Rejouer » relance un cycle. Hors de l'écran, le cycle se met en pause.
    const fin = sc.fixes[sc.fixes.length - 1];
    const poser = s => { sc.rendre(svg, s, s * sc.duree, outils); etapes(s); };
    const plein = () => pas.forEach(el => el.style.setProperty("--p", "1"));   // arrêt sur le résultat : le dernier temps est fini
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "rejouer"; btn.textContent = "Rejouer"; btn.hidden = true;
    btn.setAttribute("aria-label", "Rejouer l'animation : " + (cap ? cap.textContent : ""));
    fig.querySelector(".legende").after(btn);
    let t0 = null, ecoule = 0, joue = false, raf = 0;
    const boucle = now => {
      if (t0 === null) t0 = now - ecoule;
      ecoule = now - t0;
      const s = Math.min(ecoule / sc.duree, fin);
      poser(s);
      if (s >= fin) { plein(); joue = false; raf = 0; btn.hidden = false; btn.textContent = "Rejouer"; return; }
      raf = requestAnimationFrame(boucle);
    };
    const lancer = () => { ecoule = 0; t0 = null; joue = true; btn.hidden = true; if (!raf) raf = requestAnimationFrame(boucle); };
    poser(fin); plein(); btn.hidden = false; btn.textContent = "Voir le procédé";   // style 2 : rien ne bouge sans un geste du visiteur
    btn.addEventListener("click", lancer);
  }

  const lancer = () => {
    if (!document.querySelector(".coupe.anim")) return;
    document.body.insertAdjacentHTML("afterbegin", DEFS);
    document.querySelectorAll(".coupe.anim[data-scene]").forEach(monter);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", lancer) : lancer();
})();
