# Rivista Maydan — sito web

Il sito di [maydan.it](https://maydan.it): Astro 5, statico, in italiano e inglese, con un pannello (Sveltia CMS) da cui
la redazione aggiorna i contenuti.

- **Per la redazione**: [guida-redazione.md](guida-redazione.md)
- **Per chi mantiene il sito**: [documentazione.md](documentazione.md)
- **Stato del progetto e decisioni**: [CLAUDE.md](CLAUDE.md)

## Comandi

```bash
npm install
npm run dev      # sito in locale su http://localhost:4321
npm run build    # sito finito in dist/
```

## Com'è organizzato

```
public/admin/     il pannello (config.yml = sezioni e campi)
public/img, pdf   immagini e PDF
src/pages/it, en  volumi, attività e pagine (un file per voce e per lingua)
src/data/         homepage, call, team, comitati, contatti, logo
src/layouts/      impaginazione
src/lib/          regole comuni (homepage, ordine dei volumi, feed)
scripts/          controlli
```

## Pubblicazione

Ogni commit sul ramo `main` viene pubblicato da Cloudflare Pages in circa un minuto. Il pannello pubblica allo stesso
modo: una pubblicazione è un commit.
