// ===============================
//  SYSTEME DE LANGUE FR / EN
//  + DETECTION AUTOMATIQUE
// ===============================

// Applique la langue à tous les éléments
function applyLang(lang) {
    document.querySelectorAll("[data-fr]").forEach(el => {
        el.textContent = el.getAttribute(`data-${lang}`);
    });

    // Sauvegarde du choix
    localStorage.setItem("lang", lang);
}

// Définir la langue manuellement via les boutons
function setLang(lang) {
    applyLang(lang);
}

// Détection automatique au premier chargement
(function () {
    let saved = localStorage.getItem("lang");

    if (!saved) {
        // Détection navigateur
        let browserLang = navigator.language || navigator.userLanguage;

        if (browserLang.startsWith("fr")) {
            saved = "fr";
        } else {
            saved = "en";
        }

        localStorage.setItem("lang", saved);
    }

    applyLang(saved);
})();