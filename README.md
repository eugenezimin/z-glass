# Z-Glass for Obsidian

![Z-Glass: a macOS 27 theme for Obsidian, with Liquid Glass and every knob](./branding/social-preview.png)

[![CI](https://img.shields.io/github/actions/workflow/status/eugenezimin/z-glass/ci.yml?branch=main&label=CI)](https://github.com/eugenezimin/z-glass/actions/workflows/ci.yml) [![Release workflow](https://img.shields.io/github/actions/workflow/status/eugenezimin/z-glass/release.yml?label=release%20workflow)](https://github.com/eugenezimin/z-glass/actions/workflows/release.yml) [![Latest release](https://img.shields.io/github/v/release/eugenezimin/z-glass?sort=semver&label=latest%20release)](https://github.com/eugenezimin/z-glass/releases/latest) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?label=Obsidian%20downloads&query=%24%5B%22Z-Glass%22%5D.download&url=https%3A%2F%2Freleases.obsidian.md%2Fstats%2Ftheme&color=7c3aed&logo=obsidian&logoColor=white)](https://obsidian.md/themes?search=Z-Glass) [![Last commit](https://img.shields.io/github/last-commit/eugenezimin/z-glass)](https://github.com/eugenezimin/z-glass/commits/main) [![Stars](https://img.shields.io/github/stars/eugenezimin/z-glass?style=flat)](https://github.com/eugenezimin/z-glass/stargazers) [![Issues](https://img.shields.io/github/issues/eugenezimin/z-glass)](https://github.com/eugenezimin/z-glass/issues)

Z-Glass is an Obsidian theme that makes the app look and feel like a native macOS 27 app. The sidebar runs edge to edge as one glass surface, the toolbar stays opaque while a note fades softly beneath it, tabs sit as raised capsules in a recessed track the way they do in Safari and Finder, and menus, popovers and the command palette are drawn in frosted glass with the brighter rim and darker edge that macOS 27 gave Liquid Glass. Almost everything can be changed, from the corner radius and the strength of the glass to each heading size and every color in the syntax highlighting.

![Z-Glass in light mode, with the glass sidebar, capsule tabs and a note](./images/light.png)

## What it looks like

Corners follow the macOS geometry. Every radius in the theme is a share of a single window radius, 20 pixels by default as in macOS 27, so nested shapes stay concentric when you change it, and Obsidian's squircle corner shape keeps the curves as smooth as Apple's. Selection behaves as it does in Finder, where the selected note is tinted with the accent and set in semibold while the folder glyphs take the accent color, and both fall back to gray the moment Obsidian moves to the background. When a plugin such as Iconize or Iconic gives a folder or a note an icon of its own, that icon takes the place of the theme's glyph instead of sitting beside it.

The command palette and the quick switcher open as Spotlight, a large glass search field with the results underneath, and highlighted results, menu items and the selected page in Settings are filled with the accent and lettered in white. Buttons are capsules with the thin strokes and light shadows of macOS 27, text fields get the soft accent focus ring of AppKit, and the status bar floats in the corner as a small glass capsule.

![The command palette drawn as Spotlight, a large glass search field with the results underneath](./images/spotlight.png)

Colors come from Apple's system palette in both appearances, so callouts, the graph view and highlights use the same red, orange, mint and blue as the rest of the Mac. The accent is macOS blue unless you choose another one of the macOS accents, Obsidian's own accent setting or any color of your own.

With Settings → Appearance → Translucent window turned on, the desktop shows through the sidebars only, while the note itself stays opaque, which is how macOS treats content. In a translucent window the menus, popovers and status bar give up their blur and carry a denser tint instead, because Chromium stops repainting a see-through sidebar cleanly as it scrolls once anything on the page is blurred.

## Syntax highlighting

Code is highlighted in the editor and in reading view from one set of 23 token colors, so a note reads the same in both. Five palettes ship with the theme, each in a light and a dark version. Xcode's is the default, and the others are GitHub, Solarized, an original palette named Aurora that draws on the macOS system colors, and Monochrome, which keeps structure in grays and lets the accent mark literals. You can change any single token on top of whichever palette is active, and that color then wins over the palette until you reset it. Keyword weight, comment style, code size, line height, rounding, wrapping and ligatures are adjustable as well.

![Z-Glass in dark mode, showing Swift and TypeScript highlighted with the Xcode palette](./images/dark.png)

![The same TypeScript highlighted with the Xcode, GitHub, Solarized and Aurora palettes](./images/palettes.png)

## Customizing

Z-Glass reads its options through the [Style Settings](https://github.com/mgmeyers/obsidian-style-settings) plugin. Once it is installed and enabled, Settings → Style Settings → Z-Glass lists the options in five groups. Look and materials covers the corner radius and shape, glass strength and blur, the sidebar style, the toolbar and control heights, the tab style and the side of the tab close button, the scroll edge and the status bar. Colors covers the accent, the sidebar selection and glyphs, and every background and text color. Typography covers the fonts, sizes, line height, line length, and the size, weight and color of each heading. Content covers callouts, tags, tables, quotes, checkboxes and buttons. Code covers the palette and the token colors described above.

<p align="center"><img src="./images/style-settings.png" alt="The Look and materials group of Z-Glass in Style Settings, with the corner radius, corner shape and glass strength" width="640"></p>

The theme doesn't depend on the plugin, because every default lives in the CSS itself, so without Style Settings you simply get the macOS 27 look, and an option takes effect only once you change it there.

Of the three sidebar styles, Edge to edge glass is the macOS 27 sidebar, Floating panel brings back the inset rounded panel of macOS 26, and Solid drops the glass altogether.

## Installing

Download `theme.css` and `manifest.json` from the [latest release](https://github.com/eugenezimin/z-glass/releases/latest), put them in `.obsidian/themes/Z-Glass` inside your vault, and choose Z-Glass under Settings → Appearance → Themes. Once the theme is listed in Obsidian's community directory, it will also be found by searching for Z-Glass under Settings → Appearance → Themes → Manage, and updates will arrive on their own. Z-Glass needs Obsidian 1.15 or later.

## Building

The theme is written as partials in `src/`, and `npm run build` joins them into `theme.css` with the Style Settings block from `src/settings.yaml` at the top. The build writes the heading and token pickers itself from the defaults in the CSS, so the colors shown in Style Settings always match the palette. Setting `OBSIDIAN_THEME_DIR` to a vault's `.obsidian/themes/Z-Glass` folder makes every build copy the theme there, and `npm run dev` rebuilds on each change, which Obsidian picks up at once.

`npm test` needs nothing beyond Node and checks that the settings and the CSS agree, which means every option has a rule behind it, every variable the theme reads is declared somewhere, every palette defines every token in both appearances, and the committed `theme.css` matches the sources.

For trying changes by eye, the `vault-test` folder holds sample notes that exercise every part of the theme, from headings, callouts, tables and tasks to code in ten languages.

## License

Z-Glass is released under the [MIT License](LICENSE).
