# Make your own Christmas card

En statisk hemsida i HTML, CSS och JavaScript med två kortstilar: Overprint och Geometric. Inget behöver byggas eller installeras.

## Titta på den
Dubbelklicka på `index.html`.

## Publicera med GitHub Pages
1. Lägg `index.html`, `README.md` och mapparna `css`, `js`, `fonts` och `images` överst i repot.
2. Gå till **Settings → Pages**, välj **Deploy from a branch**, **main** och **/ (root)**, och spara.
3. Adressen blir https://moakihlstrom-creator.github.io/Christmas-card-maker-website/

## Filerna
| Fil | Innehåll |
| --- | --- |
| `index.html` | Rubrik, beskrivning och sidans struktur |
| `css/style.css` | Typsnitt, färger och layout |
| `js/style-overprint.js` | Stilen Overprint: paletter, reglage och motiv |
| `js/style-geometric.js` | Stilen Geometric: paletter, reglage och motiv |
| `js/app.js` | Stilväxling, knappar, animation och spara |
| `fonts/` | Typsnitten med licenser (SIL Open Font License) |
| `images/` | Ikon och delningsbild |

## Vanliga ändringar
- **Rubrik och beskrivning:** `index.html`, sök efter `<h1>`.
- **Hälsningen på korten:** `js/app.js`, sök efter `txt:[`.
- **Paletter:** listan `PL` i respektive stilfil.

Besökarens senaste kort sparas bara i besökarens egen webbläsare. Sidan laddar inget från andra webbplatser.
