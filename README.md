# SEKTOR 3: Srdce Trionu

Statická webová prezentace, e-shop (Print & Play + 3D tisk STL) a interaktivní digitální **Lodní deník** pro rodinnou sci-fi stolní hru **SEKTOR 3: Srdce Trionu**.

## Spuštění na GitHub Pages (bez build kroku)

Web je čistě statický (`index.html`, `style.css`, `config.js`, `story.js`, `app.js` + složka `img/`).

1. Nahraj repozitář na GitHub (soubor `.nojekyll` je již připraven).
2. Otevři **Settings → Pages**.
3. V sekci **Build and deployment** vyber **Deploy from a branch**.
4. Zvol větev `main` a složku `/ (root)` a klikni na **Save**.
5. Za 1–2 minuty poběží web na `https://<tvoje-jmeno>.github.io/<nazev-repozitare>/`.

## Jak upravovat obsah

- **`config.js`**: Ceny, odkazy na SimpleShop / Gumroad (`basicUrl`, `collectorUrl`), Formspree ID (`printFormAction`), jednotky a odkazy na náhledy.
- **`story.js`**: Všech 30 kapitol Lodního deníku (5 vítězných souřadnic a 5 tajných záznamů mytologie pro každou ze tří frakcí).
- **`img/`**: Pouze zmenšené náhledy `.webp` (max. 800 px) s napevno zapečeným vodoznakem.

## Bezpečnostní pravidlo repozitáře

Do veřejného repozitáře **nikdy nevkládej tiskové A4 PDF archy ani `.stl` soubory**. Soubor `.gitignore` automaticky blokuje přípony `.stl`, `.pdf`, `.3mf` a `.obj`.
