/* Style 2 du site de la plateforme : comportements. Aucun contenu ici, tout est dans le HTML produit par construire2.py.
   Source : site/style2/style2.js (copiée dans public/style-2/assets/ à chaque construction). */
const racine = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* Clair ou sombre : le choix est gardé dans le navigateur (« ipgg-style2-theme ») ; ?theme=sombre le force. */
const boutonTheme = $("#theme");
function theme(t, garder) {
  if (t === "sombre") racine.dataset.theme = "sombre"; else delete racine.dataset.theme;
  if (boutonTheme) { boutonTheme.textContent = t === "sombre" ? "Passer au clair" : "Passer au sombre"; boutonTheme.setAttribute("aria-pressed", t === "sombre"); }
  if (garder) { try { localStorage.setItem("ipgg-style2-theme", t); } catch (e) {} }
}
function theme2(t, garder) { theme(t, garder); $$("[data-theme-set]").forEach(b => b.setAttribute("aria-pressed", b.dataset.themeSet === t)); }
theme2(racine.dataset.theme === "sombre" ? "sombre" : "clair", new URLSearchParams(location.search).has("theme"));   // un thème demandé par l'adresse est retenu
if (boutonTheme) boutonTheme.onclick = () => theme2(racine.dataset.theme === "sombre" ? "clair" : "sombre", true);
$$("[data-theme-set]").forEach(b => b.onclick = () => theme2(b.dataset.themeSet, true));   // la barre de comparaison

/* Petit écran : « Menu » ouvre la liste de toutes les pages ; le sommaire de la rubrique est replié au départ. */
const ouvrir = $("#ouvrir-index"), index = $("#index");
if (ouvrir && index) ouvrir.onclick = () => { index.hidden = !index.hidden; ouvrir.setAttribute("aria-expanded", !index.hidden); ouvrir.textContent = index.hidden ? "Menu" : "Fermer"; };
const sommaire = $(".sommaire"), etroit = matchMedia("(max-width:1000px)");
if (sommaire) {
  const regler = () => { sommaire.open = !etroit.matches; };
  regler(); etroit.addEventListener("change", regler);
  $("summary", sommaire).addEventListener("click", e => { if (!etroit.matches) e.preventDefault(); });   // grand écran : toujours ouvert
}

/* « Copier la phrase » */
$$("[data-copier]").forEach(b => { const txt = b.textContent; b.onclick = () => { const t = $(b.dataset.copier).textContent.replace(/[«»]/g, "").trim();
  try { navigator.clipboard.writeText(t); b.textContent = "Copiée"; } catch (_) { b.textContent = "Sélectionnez le texte"; } setTimeout(() => b.textContent = txt, 1800); }; });

/* Formulaire de contact : aucun serveur, il prépare un message dans le logiciel de messagerie du visiteur. */
const fc = $("form.contact");
if (fc) fc.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(fc), v = k => (d.get(k) || "").toString().trim();
  const corps = `${v("message")}\n\n${v("nom")}\n${v("organisme")}\n${v("courriel")}`;
  location.href = `mailto:${fc.dataset.mail}?subject=${encodeURIComponent(`[${v("objet")}] ${v("organisme")}`)}&body=${encodeURIComponent(corps)}`; });

/* Notes de relecture (« À VALIDER ») : le bouton n'apparaît que si la page en contient ; ?av les affiche d'emblée. */
const notes = $("#notes"), nb = $$(".av-note").length;
if (notes && nb) { notes.hidden = false;
  const voir = on => { document.body.classList.toggle("av", on); notes.textContent = on ? "Masquer les notes de relecture" : `Notes de relecture (${nb})`; };
  voir(new URLSearchParams(location.search).has("av")); notes.onclick = () => voir(!document.body.classList.contains("av")); }
