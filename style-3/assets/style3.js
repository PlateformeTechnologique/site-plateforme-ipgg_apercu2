/* Style 3 : le menu du téléphone (rubriques, et pages de la rubrique où l'on est) et les notes de relecture « À valider ». */
(() => {
  // clair ou sombre : le choix est gardé dans le navigateur (« ipgg-style3-theme ») ; ?theme=sombre le force
  const racine = document.documentElement, bt = document.getElementById("theme3");
  const theme = (v, garder) => {
    if (v === "sombre") racine.dataset.theme = "sombre"; else delete racine.dataset.theme;
    if (bt) { bt.textContent = v === "sombre" ? "Passer au clair" : "Passer au sombre"; bt.setAttribute("aria-pressed", String(v === "sombre")); }
    document.querySelectorAll("[data-theme-set]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeSet === v)));
    if (garder) { try { localStorage.setItem("ipgg-style3-theme", v); } catch (e) {} }
  };
  theme(racine.dataset.theme === "sombre" ? "sombre" : "clair", new URLSearchParams(location.search).has("theme"));
  if (bt) bt.addEventListener("click", () => theme(racine.dataset.theme === "sombre" ? "clair" : "sombre", true));
  document.querySelectorAll("[data-theme-set]").forEach(b => b.addEventListener("click", () => theme(b.dataset.themeSet, true)));
  const b = document.querySelector(".tete .menu"), idx = document.getElementById("menu3");
  if (b && idx) b.addEventListener("click", () => {
    const ouvert = b.getAttribute("aria-expanded") === "true";
    b.setAttribute("aria-expanded", String(!ouvert)); idx.hidden = ouvert;
  });
  // Échap referme le menu et rend la main au bouton
  if (b && idx) document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && !idx.hidden) { idx.hidden = true; b.setAttribute("aria-expanded", "false"); b.focus(); }
  });
  // le formulaire de contact prépare un courriel (pas d'envoi par le site)
  const fc = document.querySelector("form.contact");
  if (fc) fc.addEventListener("submit", ev => {
    ev.preventDefault();
    const d = new FormData(fc), v = k => (d.get(k) || "").toString().trim();
    location.href = `mailto:${fc.dataset.mail}?subject=${encodeURIComponent(`[${v("objet")}] ${v("organisme")}`)}&body=${encodeURIComponent(`${v("message")}\n\n${v("nom")}\n${v("organisme")}\n${v("courriel")}`)}`;
  });
  document.querySelectorAll("[data-copier]").forEach(b => b.addEventListener("click", () => {
    const t = document.querySelector(b.dataset.copier).textContent.replace(/[«»]/g, "").trim();
    navigator.clipboard && navigator.clipboard.writeText(t).then(() => { const x = b.textContent; b.textContent = "Copiée"; setTimeout(() => b.textContent = x, 1600); });
  }));
  const n = document.getElementById("notes3");
  if (n) {
    let vu = false;
    try { vu = localStorage.getItem("ipgg-notes") === "1"; } catch (e) {}
    const poser = v => { document.body.classList.toggle("notes", v); n.setAttribute("aria-pressed", String(v)); try { localStorage.setItem("ipgg-notes", v ? "1" : "0"); } catch (e) {} };
    poser(vu);
    n.addEventListener("click", () => poser(!document.body.classList.contains("notes")));
  }
})();
