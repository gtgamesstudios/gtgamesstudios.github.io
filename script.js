"use strict";

const root = document.documentElement;
const languageButton = document.querySelector("#language");
const viewer = document.querySelector("#viewer");
const isPrivacyPage = location.pathname.endsWith("/privacy.html");

function setLanguage(language, updateUrl = false) {
  const isEnglish = language === "en";
  root.lang = language;
  root.dir = isEnglish ? "ltr" : "rtl";
  document.title = isPrivacyPage
    ? isEnglish ? "Bubble Shooter Privacy Policy | GT Games Studios" : "سياسة الخصوصية | Bubble Shooter"
    : "Bubble Shooter | GT Games Studios";
  languageButton.setAttribute("aria-label", isEnglish ? "التبديل إلى العربية" : "Switch to English");

  const url = new URL(location.href);
  if (updateUrl) {
    url.searchParams.set("lang", language);
    try { history.replaceState(null, "", url); } catch { /* local file browsing */ }
  }
  for (const link of document.querySelectorAll("[data-local]")) {
    const target = new URL(link.href);
    target.searchParams.set("lang", language);
    link.href = target.href;
  }
  for (const image of document.querySelectorAll("[data-shot]")) {
    const source = "./assets/" + language + "-" + image.dataset.shot + ".webp";
    image.alt = isEnglish ? image.dataset.altEn : image.dataset.altAr;
    if (image.getAttribute("src") !== source) image.src = source;
    image.closest("a").href = source;
  }
  if (viewer) viewer.querySelector(".close").setAttribute("aria-label", isEnglish ? "Close image" : "إغلاق الصورة");
}

setLanguage(new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ar");
languageButton.hidden = false;
languageButton.addEventListener("click", () => setLanguage(root.lang === "ar" ? "en" : "ar", true));

if (viewer?.showModal) {
  for (const link of document.querySelectorAll("[data-preview]")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const original = link.querySelector("img");
      const enlarged = viewer.querySelector("img");
      enlarged.src = link.href;
      enlarged.alt = original.alt;
      viewer.querySelector("#viewer-caption").textContent =
        link.closest("figure").querySelector('[data-lang="' + root.lang + '"]').textContent;
      viewer.showModal();
    });
  }
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
}
