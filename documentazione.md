# Documentazione tecnica del sito Maydan

Per chi mantiene il sito. La redazione usa invece [guida-redazione.md](guida-redazione.md).
Lo stato del progetto, le decisioni prese e le cose in sospeso sono in [CLAUDE.md](CLAUDE.md).
Aggiornata al 10 dicembre 2026.

## 1. Com'è fatto

| Pezzo | Dove | Note |
|---|---|---|
| Sito | Astro 5, statico | `astro.config.mjs`: `site: https://maydan.it`, sitemap, due lingue con prefisso (`/it/…`, `/en/…`) |
| Codice | GitHub `Axerck/maydan-website`, ramo `main` | passerà all'organizzazione `RivistaMaydan` |
| Pubblicazione | Cloudflare Pages, progetto `maydan-website`, account `maydan-gestionale` | ogni commit su `main` = una costruzione (circa un minuto); ogni altro ramo = un'anteprima |
| Pannello | Sveltia CMS in `public/admin/` (`index.html`, `config.yml`) | scrive su GitHub attraverso il worker |
| Accesso | Worker Cloudflare `maydan-cms-auth` (codice in `~/Sites/maydan-cms-auth`, solo git locale) | link via email per la redazione, GitHub per chi ha un account |
| Newsletter | MailerLite (modulo in `src/components/Contatti.astro`) | il feed RSS del sito è letto anche da e-newsletter |

Il sito non ha server né database: i contenuti sono file nel repository, e il pannello è un modo comodo di modificarli.

## 2. Dove stanno i contenuti

| Contenuto | File |
|---|---|
| Volumi | `src/pages/{it,en}/pubblicazioni/vol-N.md` |
| Attività | `src/pages/{it,en}/attivita/*.md` |
| Pagine in più | `src/pages/{it,en}/pagine/*.md` |
| Homepage | `src/data/homepage-{it,en}.json` |
| Call e linee guida | `src/data/call-e-linee-guida-{it,en}.json` |
| Chi siamo, Contatti, Comunicato | `src/data/pagine/…`, `src/data/contatti-{it,en}.json` |
| Team, comitati, comitato scientifico | `src/data/team.json`, `structure.json`, `comitato-scientifico.json` |
| Colori del logo | `src/data/logo.json` |
| Testi fissi dell'interfaccia | `src/data/ui.ts` |
| Immagini e PDF | `public/img/…`, `public/pdf/…`, `public/team/` |
| Redirect delle pagine vecchie | `public/_redirects` |

Codice che conviene conoscere:

- `src/layouts/Layout.astro`: intestazione, piè di pagina, cambio lingua (apre l'altra lingua allo stesso punto della pagina).
- `src/lib/home.ts`: riquadri della homepage e link che funzionano nelle due lingue (`linkVoce`, `linkLocale`).
- `src/lib/volumi.ts`: l'unica regola per l'ordine dei volumi (numero, poi data, poi anno).
- `src/lib/feed.ts`: il feed RSS.
- `src/lib/voci.ts` e `astro.config.mjs`: una voce senza titolo non viene pubblicata (né pagina, né elenchi, né sitemap).
- `src/pages/admin/*.ts`: il logo animato, generato con i colori della sezione «Logo».

## 3. Il pannello (`public/admin/config.yml`)

- Italiano e inglese nella stessa voce. Per ogni campo: `i18n: true` = un testo per lingua; `i18n: duplicate` = stesso
  valore nelle due lingue. Ogni volta che si tocca `config.yml`: `node scripts/controlla-lingue.cjs`.
- Bozze sì, revisione no: «Salva» crea un ramo `cms/…` con una richiesta di unione (nessuna costruzione);
  «Pubblica» = un commit su `main` = una costruzione.
- I file caricati dentro una voce viaggiano nel commit della voce. Quelli caricati o cancellati dall'archivio dei file
  fanno un commit a parte, con `[skip ci]` nel messaggio: Cloudflare non ricostruisce.
- **`[skip ci]` in un qualsiasi messaggio di commit fa saltare la costruzione.** Utile per le sole note, da evitare altrimenti.
- Cartelle dei file per sezione (`media_folder` sul campo e sulla sezione). I file già caricati non vanno spostati.
- La versione di Sveltia è fissata in `public/admin/index.html`.

## 4. Lavorare in locale

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # il sito finito in dist/
```

Per provare il pannello sui file locali serve Chrome o Edge: `http://localhost:4321/admin/index.html` →
«Work with Local Repository».

Controlli prima di pubblicare una modifica al codice:

```bash
npm run build
node scripts/controlla-lingue.cjs
```

`scripts/confronta-testi.py` confronta parola per parola due siti costruiti; è servito per il passaggio dal sito vecchio.

## 5. Pubblicare

Un `git push` su `main` pubblica. La regola GitHub «Protect main» chiede una richiesta approvata, ma l'amministratore e
l'app «Maydan redazione» (quella del pannello) possono scrivere direttamente. «Proteggi la storia del sito» vieta a
tutti cancellazioni e riscritture di `main`.

Se una costruzione fallisce il sito resta com'era, e Cloudflare manda un'email all'indirizzo dell'account di Maydan
(notifica «Costruzione del sito fallita (maydan-website)»).

Per annullare una modifica: `git revert` del commit e push.

## 6. Accesso della redazione

- Entra chi è amministratore della newsletter `maydan` su e-newsletter: riceve un link via email dalla pagina
  `https://maydan-cms-auth.maydan-gestionale.workers.dev/accedi` (ci porta «Accedi» nel piè di pagina).
- Il worker scambia la sessione con un token della GitHub App «Maydan redazione», installata solo su questo repository.
- Configurazione in `~/Sites/maydan-cms-auth/wrangler.toml`; pubblicazione con `wrangler deploy`, collegato all'account
  Cloudflare di Maydan. Il codice è comune con `~/Sites/SeSaMO/sesamo-auth`: vanno tenuti allineati.

## 7. Google

- `robots.txt`, sitemap (`/sitemap-index.xml`), canonical e hreflang sono generati dal sito.
- Le pagine del sito precedente che non esistono più hanno un redirect permanente in `public/_redirects`.
- Le anteprime su `*.pages.dev` hanno `noindex` (lo mette Cloudflare); `/admin` e la 404 sono fuori dalla sitemap.
- Non cambiare l'indirizzo di una pagina pubblicata senza aggiungere il redirect.
