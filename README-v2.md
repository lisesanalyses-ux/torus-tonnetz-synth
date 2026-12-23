# Torus Tonnetz Synth (`torus-tonnetz-synth`)

Interaktivní webová hudební aplikace postavená na principech tónové sítě (**Tonnetz**) a geometrie **3D toroidu**. Umožňuje volnou hru, meditaci s přírodními zvukovými kulisami, ladění na 432 Hz, vrstvení smyček i export do WAV a MIDI.

## 🗺️ Mapa projektu (Struktura repozitáře)

```text
torus-tonnetz-synth/
├── index.html          # Hlavní vstupní HTML soubor (struktura UI a ovládací panely)
├── style.css           # Vzhled aplikace, tmavé téma, responzivní mřížka a styly prvků
├── app.js              # Kompletní aplikační logika (Web Audio API, 3D projekce, looper, MIDI/WAV export)
├── README.md           # Dokumentace projektu a mapa souborů
└── LICENSE             # Licence MIT pro open-source sdílení
```

## ✨ Hlavní funkce

* **2D Tonnetz & Interaktivní 3D Toroid:** Plynulé přepínání mezi šestiúhelníkovou tónovou sítí a otáčivým 3D modelem toroidu (s vyladěnou citlivostí rotace) včetně vykreslování geometrie akordů.
* **Zvukové rejstříky (Web Audio API):** Syntéza v reálném čase bez nutnosti externích zvukových bank – **Harfa**, **Tibetská mísa** a **Elektrické piano**.
* **Ovládání myší, dotykem i klávesnicí:** Hra přímo na klávesnici počítače (řady `Q–P`, `A–L`, `Z–M`) se zvýrazněním vybraných hudebních stupnic (chromatická, pentatonika).
* **Relaxační a meditační režim:**
  * Předdefinované relaxační melodie a **Arpeggiator**.
  * Přírodní zvukové kulisy generované procedurálně (déšť, šumění moře, praskání ohně).
  * Přepínání ladění **440 Hz / 432 Hz**, podkladový **Dron** a **Časovač spánku** (postupný fade-out).
* **Produkce a export:** Vícestopý looper pro vrstvení smyček a přímý export nahrávky do formátu **WAV** i **MIDI**.

## 🚀 Spuštění a nasazení na GitHub Pages

1. Vytvořte nový repozitář na GitHubu s názvem **`torus-tonnetz-synth`**.
2. Nahrajte všechny soubory (`index.html`, `style.css`, `app.js`, `README.md`, `LICENSE`) přímo do kořenové složky repozitáře.
3. Pro spuštění aplikace online přejděte na GitHubu do **Settings → Pages**, vyberte větev `main` a složku `/ (root)` a uložte. Aplikace pak poběží na adrese `https://<vase-jmeno>.github.io/torus-tonnetz-synth/`.
