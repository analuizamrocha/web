# Fonts

Self-hosted font files loaded with `next/font/local` in `src/app/layout.tsx`.

| File | Family | Source | Weights used |
| --- | --- | --- | --- |
| `montserrat-latin-variable.woff2` | Montserrat (variable, latin subset) | Google Fonts, `montserrat/v31` | 400–700 |
| `literata-latin-variable.woff2` | Literata (variable, latin subset) | Google Fonts, `literata/v40` | 400–700 |

Both families are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
The license notice is embedded in each file's metadata.

They are the same files `next/font/google` used to download at build time. Keeping
them in the repo means `bun run build` makes no network request for fonts, so CI
cannot fail when Google Fonts is unreachable.

To update a file, request the CSS from
`https://fonts.googleapis.com/css2?family=<Family>:wght@400;700&display=swap` with a
modern browser user agent, copy the `/* latin */` `woff2` URL, and replace the file.
