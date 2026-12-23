![Torus Tonnetz Synth Banner](banner.png)

# Torus Tonnetz Synth (`torus-tonnetz-synth`)

Interaktivní webová hudební aplikace (PWA) postavená na principech tónové sítě (**Tonnetz**) a geometrie **3D toroidu**. Umožňuje volnou hru myší, klávesnicí i fyzickým **MIDI kontrolérem**, meditaci s přírodními zvukovými kulisami, ladění na **432 Hz**, vrstvení smyček i export do **WAV** a **MIDI**.

## 🗺️ Mapa projektu (Kompletní struktura repozitáře)

```text
torus-tonnetz-synth/
├── index.html          # Hlavní vstupní HTML soubor (CZ/EN rozhraní, napojení na PWA)
├── style.css           # Vzhled aplikace, tmavé téma, MIDI indikátor a responzivní mřížka
├── app.js              # Aplikační logika (Web Audio API, 3D toroid, Web MIDI, CZ/EN, looper)
├── manifest.json       # Konfigurace PWA pro instalaci na plochu mobilu a počítače
├── sw.js               # Service Worker pro offline fungování aplikace
├── banner.png          # Grafický banner pro úvodní stránku repozitáře a ikonu aplikace
├── README.md           # Dokumentace projektu a mapa souborů
└── LICENSE             # Licence MIT pro open-source sdílení
```

## ✨ Hlavní funkce (V2.0)

* **2D Tonnetz & Interaktivní 3D Toroid:** Plynulé přepínání mezi šestiúhelníkovou tónovou sítí a otáčivým 3D modelem toroidu (s vyladěnou citlivostí rotace).
* **Podpora fyzických MIDI kontrolérů (Web MIDI API):** Stačí připojit MIDI klávesy přes USB a hrát přímo na reálný nástroj se světelnou odezvou v aplikaci.
* **Dvojjazyčné rozhraní (CZ / EN):** Okamžité přepínání mezi češtinou a angličtinou tlačítkem v horní liště.
* **Instalovatelná aplikace (PWA):** Možnost přidat na domovskou obrazovku telefonu nebo počítače a používat i bez připojení k internetu.
* **Relaxace & 432 Hz:** Syntezátor (Harfa, Tibetská mísa, Elektrické piano), přírodní kulisy (déšť, moře, oheň), ladění 432 Hz, podkladový dron, časovač spánku, vícestopý looper a export do WAV/MIDI.
