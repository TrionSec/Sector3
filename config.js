window.SEKTOR_CONFIG = {
  media: {
    heroImg: "img/hero-tabletop.webp",
    collectorImg: "img/collector-bundle.webp"
  },

  shop: {
    basicPrice: "200 Kč",
    basicUrl: "#simpleshop-zaklad", // Nahraď odkazem ze SimpleShopu / Gumroadu
    collectorPrice: "400 Kč",
    collectorUrl: "#simpleshop-sberatelska",
    printFormAction: "https://formspree.io/f/TVUJ_KOD" // Nahraď svým Formspree ID
  },

  specialDeck: [
    { name: "Hrdina Voran", type: "Akční karta", effect: "Legendární hledač artefaktů vstoupí do hry a okamžitě posílí útok tvé vybrané jednotky." },
    { name: "Podzemní červ", type: "Akční karta", effect: "Prorazí povrch pod nepřátelskou linií a vynutí přesun nebo poškození jednotek v dosahu." },
    { name: "Naleziště krystalů", type: "Akční karta", effect: "Odhalí bohatou krystalovou žílu – získáváš okamžitý taktický bonus pro příští tah." },
    { name: "Orbitální baráky", type: "Akční karta", effect: "Výsadek z oběžné dráhy přivolá zpět do boje jednu padlou 1HP jednotku." },
    { name: "Atomovka", type: "Plošný útok", effect: "Hoď houbičkou na bojiště – všechny jednotky v dosahu dětské dlaně dostávají zásah!" },
    { name: "Orbitální paprsek", type: "Plošný útok", effect: "Zaměř cíl hodem houbičkou a spal nepřátelskou formaci shora z orbity." },
    { name: "EMP věž", type: "Akční karta", effect: "Na jedno kolo vyřadí energetické štíty a speciální schopnosti v okolí věže." },
    { name: "Voranův artefakt", type: "Akční karta", effect: "Prastarý zesilovač umožní zopakovat jeden nepovedený hod kostkou." },
    { name: "Nouzový teleport", type: "Akční karta", effect: "Přesuň ohroženou poškozenou figurku okamžitě zpět do bezpečí základny." },
    { name: "Krystalová bouře", type: "Akční karta", effect: "Jiskřivý výboj v kaňonu ztíží míření všem střelcům do konce kola." },
    { name: "Hvězdný maják", type: "Akční karta", effect: "Prohlédni si horní dvě karty balíčku a rozhodni, co přijde na bojiště." },
    { name: "Klidné kolo", type: "Klidné kolo (1/5)", effect: "Mlhovina se na chvíli ztiší. Bitva pokračuje podle běžných pravidel bez události." },
    { name: "Klidné kolo", type: "Klidné kolo (2/5)", effect: "Skenery mlčí. Soustřeď se na přesuny figurek a dobrou pozici pro hod houbičkou." },
    { name: "Klidné kolo", type: "Klidné kolo (3/5)", effect: "Krystaly jen tiše bzučí. Žádná mimořádná událost – hraješ čistou taktiku." },
    { name: "Klidné kolo", type: "Klidné kolo (4/5)", effect: "V Sektoru 3 panuje napjaté ticho před bouří. Pokračuj v běžném tahu." },
    { name: "Klidné kolo", type: "Klidné kolo (5/5)", effect: "Otevřené nebe bez rušení. Ideální chvíle postavit ležící jednotku nebo zaútočit." }
  ],

  factions: {
    fed: {
      id: "fed",
      name: "Federace",
      shortName: "Modrá flotila",
      stats: "11 jednotek · 17 HP",
      subtitle: "Modrá flotila · 11 jednotek · 17 HP",
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.28)",
      bannerImg: "img/faction-fed.webp",
      lore: "Odvážná průzkumná posádka s modulární technikou, léčivými drony a přesnou orbitální podporou.",
      units: [
        { name: "Mariňák (5×)", hp: "1 HP", count: 5, role: "Adrenalin 5–6 (útočí 2×) · Medik 3–6", img: "img/unit-fed-marinak.webp" },
        { name: "Kluzák (2×)", hp: "1 HP", count: 2, role: "Uzavřený kokpit · Miny 3–6 · Dron 4–6", img: "img/unit-fed-kluzak.webp" },
        { name: "Tank (2×)", hp: "2 HP", count: 2, role: "Plošný výstřel 5–6 · Opevnění 3–6", img: "img/unit-fed-tank.webp" },
        { name: "Křižník (2×)", hp: "3 HP", count: 2, role: "Plazmové dělo 5–6 (1 HP) · Dron 4–6", img: "img/unit-fed-kriznik.webp" }
      ]
    },
    ul: {
      id: "ul",
      name: "Úl",
      shortName: "Fialový roj",
      stats: "10 jednotek · 17 HP",
      subtitle: "Fialový roj · 10 jednotek · 17 HP",
      color: "#c084fc",
      glow: "rgba(192, 132, 252, 0.28)",
      bannerImg: "img/faction-ul.webp",
      lore: "Prastarý biologický organismus hlídající krystalové jeskyně Sektoru 3. Rychlý, neúprosný a žíravý.",
      units: [
        { name: "Dravci – pár (4×)", hp: "1 HP", count: 4, role: "Zuřivost 5–6 (4× útok, trefuje 4–6) · Pod zem 3–6", img: "img/unit-ul-dravci.webp" },
        { name: "Hydra (3×)", hp: "2 HP", count: 3, role: "Kyselina 5–6 (nejde vykrýt) · Regen 4–6", img: "img/unit-ul-hydra.webp" },
        { name: "Číhač (1×)", hp: "2 HP", count: 1, role: "Bodce 4–6 (2 cíle v řadě) · Pod zem 4–6", img: "" },
        { name: "Kolos (1×)", hp: "3 HP", count: 1, role: "Drtivý sek 5–6 (cíl + soused) · Krunýř 4–6", img: "img/unit-ul-kolos.webp" },
        { name: "Netopýsek (1×)", hp: "2 HP", count: 1, role: "Odraz plivance 5–6 · Regen 4–6", img: "img/unit-ul-netopysek.webp" }
      ]
    },
    str: {
      id: "str",
      name: "Strážci",
      shortName: "Zlatá citadela",
      stats: "9 jednotek · 19 HP",
      subtitle: "Zlatá citadela · 9 jednotek · 19 HP",
      color: "#fbbf24",
      glow: "rgba(251, 191, 36, 0.28)",
      bannerImg: "img/faction-str.webp",
      lore: "Tajemní energetičtí rytíři a chodci z dob stavitelů Trionu. Malý počet, obrovská odolnost.",
      units: [
        { name: "Čepelář (3×)", hp: "2 HP", count: 3, role: "Výpad 5–6 (útočí 2×) · Baterie 3–6", img: "img/unit-str-cepelar.webp" },
        { name: "Chodec (3×)", hp: "2 HP", count: 3, role: "Přesný výstřel 5–6 (trefuje 2–6) · Baterie 4–6", img: "img/unit-str-chodec.webp" },
        { name: "Bouřný mág (1×)", hp: "1 HP", count: 1, role: "Bouře 4–6 (houbička + dlaň) · Baterie 4–6", img: "img/unit-str-mag.webp" },
        { name: "Mateřská loď (2×)", hp: "3 HP", count: 2, role: "Roj dronů 5–6 (2 cíle) · Teleport 4–6", img: "img/unit-str-materska.webp" }
      ]
    }
  }
};
