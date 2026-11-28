<div align="center">

# IQ Lab

**Practise and estimate cognitive ability on your phone.**
Adaptive puzzles, a 50-item test, and focused training packs. Private by design: your scores never leave your device.

![Release](https://img.shields.io/badge/release-v1.3-4c9be8)
![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web-3ddc97)
![Languages](https://img.shields.io/badge/languages-EN%20%7C%20PT--BR-b794f4)
![Dependencies](https://img.shields.io/badge/dependencies-none-lightgrey)
![License](https://img.shields.io/badge/license-MIT-blue)

[**Open in browser**](https://matheusgr76.github.io/IQ_lab/) · [**Download APK**](releases/IQ-Lab-v1.3.apk) · [Português](#portugues)

<img src="docs/hero.png" alt="IQ Lab screens: home, training packs, a Fluid pack question with the rule shown, stats" width="100%">

</div>

> **Not a clinical test.** Scores are uncalibrated estimates for practice, not norm-referenced IQ. See [Accuracy and limits](#accuracy-and-limits).

## What it does

| | |
|---|---|
| **Puzzles** | Adaptive, one at a time, quit whenever. Your Puzzle IQ starts at 100 and moves after every answer, harder puzzles moving it more |
| **Full test** | 50 tasks, 10 per domain, about 40 minutes. Domain scores, a composite and a 95% range |
| **Training packs** | Pick one domain and drill it. Every answer shows the rule behind it |
| **Stats** | Radar, trend lines, per-domain table, and a weak-spots table that ranks your lowest-accuracy question types |
| **Your data** | One-tap JSON backup, a CSV with one row per answer, and import (merge or replace) |
| **Two languages** | English and Brazilian Portuguese, switched from the pill on Home. Portuguese uses its own item banks, not translations |

Five domains are measured: Verbal Comprehension, Visual Spatial, Fluid Reasoning, Working Memory and Processing Speed.

## Training packs

One pack per domain. Each has its own index and **never changes your Puzzle IQ or Full test**, so drilling cannot inflate your benchmark. Rarely seen question types come up more often, so practice stays broad.

The **Fluid pack** adds five rule families on top of the core series, letter, matrix and ordering items:

| Family | Example |
|---|---|
| Number grid | Three rows share a rule, find the missing cell |
| Odd one out | Four primes and one impostor |
| Hidden rule | `3 # 4 = 13`, `5 # 2 = 27`, so what is `6 # 3`? |
| Code | `BCD → DEF`: apply the same code to a new word |
| Syllogism | Invented words, so general knowledge cannot help |

After every answer, a tip names the rule (for example `a # b = a² − b`). The other four packs use the core items in focus mode, and the extra families are on the roadmap.

| Pack question with rule tip | Same pack in Portuguese |
|---|---|
| <img src="docs/pack_item.png" width="260"> | <img src="docs/pack_item_pt.png" width="260"> |

## Install

**Android:** download [`IQ-Lab-v1.3.apk`](releases/IQ-Lab-v1.3.apk), open it and allow installs from that source once. It works offline. Updates install over the existing app and keep your scores, as long as you do not uninstall first. Export a JSON backup now and then, because clearing app data deletes scores.

**Any phone or computer, including iPhone:** open <https://matheusgr76.github.io/IQ_lab/> and choose "Add to Home screen". Scores stay in that browser. To run locally, open `web/index.html`.

## Privacy

No account, no analytics, no tracking. Everything is stored on your device (`localStorage`) and the only way data leaves is an export you choose to make. The one network request is the IBM Plex font stylesheet from Google Fonts. It is cosmetic and the app falls back to system fonts offline.

## How scoring works

- **Items:** each has a difficulty `b` and a guessing floor `c` (1 / number of options). Probability correct is `c + (1 − c) / (1 + exp(−1.2·(θ − b)))`.
- **Full test:** ability θ per domain by expected-a-posteriori estimate over a grid with a standard-normal prior. Domain index = `100 + 15·θ`. Processing Speed uses direct speed measures as a Gaussian likelihood.
- **Composite:** weighted domain indexes (VCI .25, VSI .20, FRI .25, WMI .15, PSI .15) with a stretch factor of 1.25, because a composite of imperfectly correlated scores has less spread than a single score.
- **95% range:** ±1.96 × posterior SD, plus extra calibration uncertainty in quadrature (judgement values in `web/engine.js`). Minimum half-width 4 points.
- **Puzzles and packs:** per-domain θ updated after each answer with a shrinking step (K = .45, .30, then .20). The next item is drawn near your current θ. A pack uses the same update for its single domain.

## Accuracy and limits

- There are no population norms. "Percentile" means "if norms held".
- Difficulty of matrix, series and logic items is shifted using sample data from the [ICAR](https://icar-project.com) item bank (psychTools `ability` dataset, N = 1,525, a self-selected online sample). Only the shift constants (`CAL` in `web/gen.js`) came from that data. No ICAR items or data are in this repo.
- Verbal, mental-rotation (2D here, 3D in ICAR), working-memory and speed items are not anchored to external data.
- Portuguese verbal and logic items and all pack-only families are new and uncalibrated. Treat PT scores and pack indexes as rougher than the English Full test.
- Processing Speed is the least reliable index. A typical 95% range is about ±12 points, so a 5-point change between two tests is noise.
- Practising a puzzle type improves that puzzle type. Evidence that it raises general reasoning is weak, so use the Full test as your benchmark.

## Roadmap

- [ ] Extra rule families for the Memory, Speed and Visual packs
- [ ] Pack progress charts on Stats
- [ ] Larger verbal item banks in both languages
- [ ] Calibration study on real response data
- [ ] Bundle the fonts so the app makes no network request at all

## Build from source

No Android SDK needed. It uses [apktool](https://www.npmjs.com/package/apktool-jar) and a pure-JS signer from npm.

```bash
cd android
./build.sh        # needs java, node/npm, openssl
```

Output: `releases/IQ-Lab-local.apk`. The first run creates a signing key in `android/keys/`. **Keep that key**: an update only installs over an existing app if it is signed with the same key. The key is git-ignored.

The app is a thin WebView shell (`android/smali/`) that loads `web/` from its assets. Min Android 7.0 (API 24). The web app is plain HTML, CSS and JS with no build step.

<details>
<summary>Data model</summary>

Everything lives in one JSON object (`localStorage` key `iq-state`):

| Key | Content |
|---|---|
| `P` | Puzzle state: per-domain θ and counts, history `[unix_time, puzzle_iq]`, totals, streaks |
| `K` | Training-pack state per domain, same shape as `P` plus per-family counts |
| `F` | Full-test results: date, FSIQ, 95% range, minutes, five domain scores |
| `L` | Answer log (last 4,000 answers) |
| `seen` | Static item IDs already shown (last 400) |
| `set` | Settings, including language |

Answer log row: `[unix_time, mode (p puzzle / f full / k pack), domain, type, level 1–5, correct 0/1, seconds, timed_out 0/1, index_after, speed_z, session_start]`.

CSV columns: `datetime, mode, session, domain, type, level, correct, seconds, timed_out, puzzle_iq_after, speed_z`.

If the page runs inside a host that provides a `claude.use('db')` runtime, `web/store.js` also syncs state there. Everywhere else it uses local storage only.

</details>

## Repository layout

```
web/        the app (index.html, scripts, styles)
android/    WebView shell, resources, build script
logo/       icon sources (SVG)
releases/   built APK
docs/       screenshots
```

Hosting: GitHub Pages serves the repo root (`index.html` redirects to `web/`). Enable under Settings → Pages → Branch `main`, folder `/ (root)`.

## Changelog

| Version | Changes |
|---|---|
| **1.3** | Training packs per domain, five new Fluid rule families, rule tips after answers, fix for duplicate options in letter series |
| **1.2** | English / Portuguese toggle with Portuguese item banks, import button on Stats |
| **1.1** | Per-answer log, CSV export, weak-spots analysis |
| **1.0** | Puzzles, 50-item full test, stats, Android APK |

## License

MIT, see [LICENSE](LICENSE).

For personal practice and curiosity only. It is not a diagnostic instrument and its scores must not be used for clinical, educational or employment decisions.

---

<a id="portugues"></a>

## Português

**IQ Lab** é um app para treinar e estimar habilidades cognitivas no celular: desafios adaptativos, teste completo de 50 itens e pacotes de treino por domínio. Funciona offline e seus resultados ficam só no seu aparelho.

- **Instalar no Android:** baixe o [APK](releases/IQ-Lab-v1.3.apk) e permita a instalação uma vez. Atualizações mantêm seus resultados, desde que você não desinstale antes. Faça um backup em JSON de vez em quando.
- **No navegador:** <https://matheusgr76.github.io/IQ_lab/> e "Adicionar à tela inicial".
- **Idioma:** o botão EN | PT fica na tela inicial. O português usa itens próprios, não traduções.
- **Pacotes de treino:** um por domínio, com índice próprio que nunca altera seu QI dos desafios nem o teste completo. O pacote Fluido tem cinco famílias de regras extras e mostra a regra depois de cada resposta.
- **Aviso:** não é um teste clínico. Os resultados são estimativas de prática, sem normas populacionais, e os itens em português ainda não foram calibrados.
