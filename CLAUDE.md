# Sito Maydan con CMS — note per le sessioni di Claude

Luigi Sausa (proprietario del progetto, scrive in italiano) dà indicazioni precise: se ti scosti da quello che chiede, dillo.
Rispondigli in italiano semplice. Messaggi di commit in inglese (`feat(cms): …`, `fix: …`), salvo quelli generati dal CMS.

Stato aggiornato al 9 dicembre 2026.

## Dove siamo

- **maydan.it serve ancora il sito vecchio** (ramo `main`, copia locale in `~/Sites/maydan`). Il sito nuovo con il CMS vive sul ramo `cms-integration`
  (copia locale in `~/Sites/maydan-cms`), in anteprima su https://cms-integration.maydan-website.pages.dev
  (Cloudflare Pages manda già `X-Robots-Tag: noindex` sulle anteprime).
- Il contenuto di `main` è tutto su `cms-integration`, compresa la modifica del 7 dicembre 2026 (email di Viola Pacini).
  Se su `main` arriva qualcosa di nuovo prima del passaggio, va portato anche qui.
- Obiettivo di Luigi: mettere online il sito con il CMS così non deve più aggiornarlo lui. Condizioni: sito nuovo **uguale 1:1** a quello online
  (più logo animato e CMS), CMS intuitivo come quello di SeSaMO, nessun danno all'indicizzazione (Maydan è il primo risultato per «maydan»).
- Il passaggio si fa in un momento in cui la redazione non sta scrivendo, dopo i controlli elencati sotto.

## Cosa è stato verificato il 9 dicembre 2026

- **Pagine e SEO**: le 113 pagine comuni hanno titolo, descrizione, canonical, hreflang e lingua identici; `robots.txt` uguale; le 10 pagine
  che esistono solo sul vecchio sito hanno il redirect permanente; 404 e `/admin` sono fuori da Google e dalla sitemap.
- **Testi**: confronto parola per parola con `python3 scripts/confronta-testi.py ~/Sites/maydan/dist dist` (dopo `npm run build` nei due progetti).
  Restano 16 differenze, tutte volute o approvate da Luigi (vedi sotto).
- **Aspetto**: stili, dimensioni e posizioni misurati su tutte le pagine a 1280 e 390 px nei due siti; combaciano, tranne le differenze approvate.
- **Pannello e dati**: ogni campo del pannello corrisponde ai file; `node scripts/controlla-lingue.cjs` verifica che i campi «uguali nelle due
  lingue» abbiano davvero lo stesso valore in italiano e in inglese (va rifatto ogni volta che si tocca `config.yml`).

Differenze dal sito online approvate da Luigi (non correggerle):
scritta del logo accanto al simbolo; «Accedi» e credito nel piè di pagina; call in homepage con lo stesso testo della pagina Call
(«– terza edizione» e la riga sulla comunicazione di accettazione); gruppo «Tesoriere» vuoto nascosto (Maydan oggi non ha un tesoriere);
email di Antonio Pacifico assente (non ha dato quella nuova); «Collaborators» nell'archivio inglese; virgolette tipografiche in «Chi siamo» inglese;
locandine del seminario «Scrittura, editing…» grandi come le altre gallerie; corsivo nel titolo di un articolo del Vol. 1 dentro il titolo
(online finisce grigio e a capo); «Scopri tutte le attività» in home italiana porta a `/it/attivita` (online punta a `/attivita`, che non esiste).

Regola data da Luigi: sulle pagine inglesi si mostrano allegati, locandine e programmi **solo se sono tradotti**; se il documento è solo in
italiano compare solo sulla pagina italiana.

## Com'è fatto

- Astro 5, sito statico; `astro.config.mjs` ha `site: 'https://maydan.it'` e la sitemap. Hosting: Cloudflare Pages, progetto `maydan-website`
  sull'account Cloudflare di Maydan (`maydan-gestionale`), non su quello personale di Luigi. Ogni push su un ramo crea un'anteprima (circa un minuto).
- CMS: **Sveltia CMS** (`public/admin/index.html`, versione fissata), configurazione in `public/admin/config.yml`, backend GitHub
  `Axerck/maydan-website`, ramo `cms-integration`.
- Bozze sì, revisione no (`publish_mode: editorial_workflow` con `direct_publish`); alla pubblicazione i salvataggi diventano un solo commit
  con il nome di chi ha scritto.
- Logo animato generato dalle pagine in `src/pages/admin/*.ts` con i colori della sezione «Logo».
- Redirect permanenti per le pagine del sito vecchio: `public/_redirects` (compreso `/` → `/it/`).
- Cambio lingua sul sito: ogni pagina ha due indirizzi (`/it/…`, `/en/…`); la bandierina apre la stessa pagina nell'altra lingua **allo stesso
  punto** in proporzione (script in fondo a `Layout.astro`). Se la traduzione non esiste porta alla home di quella lingua.
- Avvio in locale: `.claude/launch.json` (`maydan-cms` sulla porta 4321; `maydan-vecchio` sulla 4322 per il sito online).
  Per provare il CMS sui file locali serve Chrome o Edge: `/admin/index.html` → «Work with Local Repository» (il browser interno di Claude non lo supporta).

### Il pannello (rifatto il 9 dicembre 2026)

- **Italiano e inglese nella stessa voce** (Sveltia i18n, `locales: [it, en]`). I file restano separati e non cambiano posto:
  `src/pages/{{locale}}/pubblicazioni|attivita|pagine/*.md` e `src/data/…-{{locale}}.json`. Per ogni campo in `config.yml`:
  `i18n: true` = un testo per lingua; `i18n: duplicate` = stesso valore nelle due lingue, si inserisce una volta (date, immagini, PDF, email,
  elenchi di articoli/documenti/loghi/call passate, scelte della home). Allegati e gallerie delle attività sono per lingua (regola qui sopra).
- Sezioni, in quattro gruppi con separatore: Contenuti (Volumi, Attività) · Pagine (Homepage, Call e linee guida, Pagine del sito, Pagine in più)
  · Redazione (Team, Struttura redazione, Comitato scientifico) · Aspetto (Logo). Etichette in parole semplici, aiuti sui campi,
  ordinamento a scelta (data/anno o titolo).
- **Homepage → Riquadri** (come lo slider di SeSaMO): si aggiunge un riquadro scegliendo il tipo — Volume (vuoto = sempre l'ultimo volume
  pubblicato), Attività, Personalizzato (scritto a mano: oggi il Comunicato). Titolo, immagine e testo arrivano dalla pagina scelta
  (`src/lib/home.ts`); ogni volume ha il gruppo facoltativo «Versione per la homepage» per un testo su misura (compilato nel Vol. 5).
  La call in cima alla home arriva da «Call e linee guida».
- I link scelti nel pannello sono salvati come nome della pagina; l'indirizzo con la lingua lo costruisce `linkVoce()` in `src/lib/home.ts`.
- Campi aggiunti per restare uguali al sito online: «Titolo della sezione articoli» nei volumi (Vol. 1: «Ricerche originali»),
  «Testo del pulsante» negli allegati delle attività.

## Accesso alla redazione

- Due modi: account GitHub, oppure **link via email** mandato solo a chi è amministratore della newsletter `maydan` su e-newsletter.
  Deciso con Luigi: la redazione entra con il link via email; li aggiunge lui su e-newsletter. GitHub resta per Luigi.
- La pagina d'accesso è sul worker, non sul sito: https://maydan-cms-auth.maydan-gestionale.workers.dev/accedi
  (ci porta il pulsante «Accedi» del piè di pagina; `/accedi` sul sito non esiste).
- Il CMS passa da un worker Cloudflare (`base_url` e `api_root` in `config.yml`): `maydan-cms-auth` sull'account Maydan, codice in `~/Sites/maydan-cms-auth`
  (solo git locale, copia del `src/` di `~/Sites/SeSaMO/sesamo-auth`, ramo `accesso-con-link`: tienili allineati). GitHub App «Maydan redazione».

## Da fare prima del passaggio

1. **Provare dal vivo il pannello bilingue** sull'anteprima (non ancora fatto: lo guarda Luigi). Due comportamenti sono noti solo dalla
   documentazione di Sveltia: gli elenchi compilati una volta con dentro un testo da tradurre (es. Volumi → Articoli) e i riquadri a scelta
   della home dentro una voce bilingue. Se uno non funziona, quell'elenco torna separato per lingua (`i18n: true` sulla lista e sui suoi campi).
2. Una pubblicazione di prova e un accesso con link via email, poi controllare che il commit tocchi solo i file giusti (italiano e inglese).
3. Ridurre le costruzioni su Cloudflare quando il sito è online (Luigi vuole il minor numero possibile di chiamate a GitHub e Cloudflare):
   limitare le anteprime ai rami che servono (le bozze del CMS stanno su rami a parte: da verificare nel pannello Cloudflare) e valutare
   `[skip ci]` nei messaggi di commit di caricamenti e cancellazioni di file.

## Da fare al passaggio su maydan.it

1. In `~/Sites/maydan-cms-auth/wrangler.toml` cambiare `PANNELLO_REDAZIONE`, `LOGO_URL`, `SITO_URL` verso https://maydan.it/… e ripubblicare il worker.
2. In `config.yml` il `branch` del backend diventa `main`.
3. Regola GitHub «Protect main» (richiede una PR approvata): togliere la regola sulle PR o mettere la GitHub App tra le eccezioni, altrimenti il CMS non può salvare.
   «Proteggi la storia del sito» (niente cancellazioni né force-push su `main` e `cms-integration`) resta.
4. Rifare i controlli: `scripts/confronta-testi.py`, URL, canonical, sitemap, robots, title/description, redirect. Poi Search Console
   (proprietà maydan.it da aggiungere: serve chi gestisce il DNS).

## Newsletter e Google

- L'iscrizione ufficiale oggi è **MailerLite** (modulo `PC44y2` in `src/components/Contatti.astro`, script in `Layout.astro`). Resta com'è: non toglierlo senza che Luigi lo chieda.
  Sul sito non c'è nessun form «contattaci» (quello vecchio è stato tolto): la pagina Contatti ha solo indirizzi email.
- Il form nuovo su e-newsletter (`newsletter.maydan.it`) non è ancora adottato da Maydan, ma è già indicizzato su Google e compare primo per «newsletter maydan».
  La soluzione (interruttore «Visibile sui motori di ricerca» per newsletter) è lavoro del repository e-newsletter (`~/Sites/AWS_Newsletter`), non di questo.
  Al lancio del form nuovo qui si sostituisce il modulo MailerLite.
- Il piè di pagina ha il credito «Sito creato con e-newsletter, un servizio di Luigi Sausa».

## In sospeso

- Avviso email di Cloudflare quando un deploy fallisce: Luigi l'ha rimandato, ricordarglielo a fine lavori sul CMS.
- Guida per la redazione, da scrivere per ultima. Deve dire: i PDF vanno compressi prima di caricarli (il CMS comprime solo le immagini, limite 24 MB);
  come si passa da italiano a inglese nella stessa voce e cosa si inserisce una volta sola; come funzionano i riquadri della home;
  quando esce un volume nuovo la home si aggiorna da sola se il riquadro «Volume» è lasciato vuoto.
  `documentazione.md` e `README.md` sono vecchi (descrivono il sito prima del CMS): vanno rifatti insieme alla guida.
- Il repository resta per ora sull'account personale di Luigi; un giorno, dopo averne parlato con Maydan, passerà all'organizzazione GitHub `RivistaMaydan`
  (allora: `repo:` in `config.yml`, autorizzazione GitHub di Cloudflare Pages, trasferimento della GitHub App).
