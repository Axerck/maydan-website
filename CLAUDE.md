# Sito Maydan con CMS — note per le sessioni di Claude

Luigi Sausa (proprietario del progetto, scrive in italiano) dà indicazioni precise: se ti scosti da quello che chiede, dillo.
Rispondigli in italiano semplice. Messaggi di commit in inglese (`feat(cms): …`, `fix: …`), salvo quelli generati dal CMS.

Stato aggiornato al 10 dicembre 2026.

## Dove siamo

- **Dal 10 dicembre 2026 maydan.it serve il sito nuovo con il CMS** (ramo `main`; unione della PR #1, commit `f4f13e0`). Il pannello
  (`https://maydan.it/admin/`) salva su `main`: ogni pubblicazione è un commit e una costruzione di maydan.it.
- Si lavora su `main` in `~/Sites/maydan-cms` (la regola «Protect main» chiede una PR, ma l'amministratore e l'app «Maydan redazione»
  possono scrivere direttamente). Il ramo `cms-integration` e la sua anteprima restano ma non servono più; `~/Sites/maydan` è la copia
  del sito vecchio (fermo a `5057b8f`), utile solo per confronti.
- Per tornare al sito vecchio: su GitHub annullare l'unione della PR #1 (revert) e rimettere nel worker i tre indirizzi dell'anteprima.
- Worker `maydan-cms-auth` ripubblicato il 10 dicembre 2026 con gli indirizzi di maydan.it (commit `664519f` nel suo repository locale):
  la pagina d'accesso porta a `https://maydan.it/admin/`. Per pubblicarlo: `wrangler deploy` in `~/Sites/maydan-cms-auth`; `wrangler` su
  questo computer è collegato di norma a un altro account Cloudflare, l'accesso dell'account di Maydan è salvato in
  `~/Library/Preferences/.wrangler/config/default.toml.maydan` (copiarlo su `default.toml` per il tempo della pubblicazione, poi rimettere
  l'altro; se è scaduto: `wrangler login` e Luigi autorizza come `maydan-gestionale`).
- **Prova sul sito vero (10 dicembre 2026)**: Luigi è entrato con il link via email da «Accedi» ed è arrivato su `maydan.it/admin/`;
  creata, pubblicata e cancellata un'attività «PROVA COLLAUDO» (commit `821096f` e `fcb3813` su `main`, una costruzione ciascuno; niente
  bozze, file o richieste rimasti). Cose imparate:
  - «Salva e pubblica» **blocca** se mancano campi obbligatori («3 campi contengono errori», con la scheda Inglese segnata): la voce con
    l'inglese vuoto si può salvare solo come bozza. La regola del sito sulle voci senza titolo resta come seconda protezione.
  - Cancellare una voce pubblicata: nell'elenco «Elimina» la mette «In attesa di eliminazione»; per renderla definitiva bisogna **aprire
    la voce** e cliccare «Elimina» lì («Verrà rimossa immediatamente»). Ripetere «Elimina» dall'elenco invece annulla la cancellazione.
  - Dopo la cancellazione la pagina sparisce subito da elenchi, feed e sitemap, ma l'indirizzo diretto può rispondere ancora per un po'
    (visto: `cache-control: s-maxage=604800` sulla pagina cancellata, 404 con un parametro qualsiasi; sembra la conservazione dei file
    vecchi di Cloudflare Pages, fino a una settimana). Se serve toglierla subito: svuotare la memoria di quell'indirizzo da Cloudflare.
  - Chi apre `maydan.it/admin/` senza essere mai entrato vede solo «Accedi con GitHub»: i redattori devono partire da «Accedi» nel piè
    di pagina (la prima volta con l'email; poi «Vai al pannello»).
- **Ancora da fare dopo la messa online**: Search Console; redattori (Luigi li aggiunge su e-newsletter; Maydan per la newsletter usa
  ancora un altro servizio, quindi il ruolo di amministratore lì serve solo per il pannello); guida; passaggio del repository
  all'organizzazione `RivistaMaydan` (deciso da Luigi: dopo la messa online).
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

- **Collaudo «prova a romperlo»** (agente che simula gli errori di un redattore, circa 25 prove sui file): le falle trovate sono corrette
  nel commit `82bad00` (immagine senza «/» iniziale che bloccava la costruzione, volume senza data in fondo al feed, tre regole diverse per
  l'«ultimo volume», doppioni in Team e nei comitati, riquadro con volume cancellato, titoli con `<`, ruolo non tradotto).
- **Pannello vero, sull'anteprima** (dal Chrome di Luigi, già dentro con il link via email): creata un'attività di prova solo in italiano,
  salvata come bozza, pubblicata, riaperta, riattivato l'inglese, cancellata. Risultati:
  - «Disabilita Inglese» c'è nel menu della lingua: una voce può esistere solo in italiano; riattivando l'inglese viene scritto solo il file
    inglese, nella cartella giusta, con data e layout copiati dall'italiano;
  - la bozza sta su un ramo `cms/…` con una richiesta di unione, e **non fa partire costruzioni su Cloudflare** (nessun controllo Cloudflare
    sul commit della bozza); pubblicare = un commit su `cms-integration` = una costruzione (circa un minuto);
  - i campi facoltativi vuoti non vengono scritti nel file; titolo con virgolette, `&` e `<` esce giusto in pagina, elenco e feed;
  - la voce solo italiana non ha pagina inglese (404), la bandierina porta a `/en/`, non compare nell'elenco inglese;
  - eliminare è in due passaggi (prima «In attesa di eliminazione», poi «Elimina» definitivo); alla fine nessun file, ramo o richiesta rimasti.
  Le prove che mancavano (file e immagini, Homepage e Call, volume) sono state fatte il 10 dicembre: vedi «Da fare prima del passaggio».

Differenze dal sito online approvate da Luigi (non correggerle):
scritta del logo accanto al simbolo; «Accedi» e credito nel piè di pagina (solo «Sito creato con e-newsletter»: il nome di Luigi è stato tolto su sua richiesta); call in homepage con lo stesso testo della pagina Call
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
- **Inglese facoltativo** (deciso da Luigi) in Volumi, Attività e Pagine in più (`i18n: { initial_locales: "all" }`): parte attivo e si spegne
  con «Disabilita Inglese». In Homepage, Call, Chi siamo e Contatti resta obbligatorio (quelle pagine inglesi esistono sempre).
- **Link scritti una volta sola** (deciso da Luigi): i link scelti nel pannello sono salvati come nome della pagina, e nel riquadro
  personalizzato si scrive l'indirizzo italiano (`/it/…`). `linkVoce()` e `linkLocale()` in `src/lib/home.ts` portano chi legge in inglese
  alla pagina inglese se esiste, altrimenti a quella italiana: mai a un 404.
- **Volumi**: campo «Numero del volume» (decide il nome del file `vol-N` e l'ordine); una sola regola per l'ordine in `src/lib/volumi.ts`
  (numero, poi data, poi anno), usata da homepage, elenco «Numeri» e feed. Un riquadro che punta a un volume cancellato mostra l'ultimo.
- **Ruolo sulle pagine personali** (10 dicembre 2026, deciso da Luigi): non è più scritto a mano nel Team (restava indietro: 17 schede su
  27 erano sbagliate). `ruoloDi()` in `src/lib/comitati.ts` lo prende dal comitato più recente in cui la persona compare: il gruppo di
  oggi, o l'ultimo con gli anni per chi è uscito. Il campo `role` del Team è ora «Titolo particolare», facoltativo, mostrato davanti.
- **Team e comitati**: due persone con lo stesso indirizzo → vale la prima; due comitati con lo stesso anno → vale il primo; una persona citata
  in un comitato ma assente in Team non compare (avviso `[struttura]` nel registro della costruzione). Campo «Ruolo (EN)» facoltativo.
- **Voci senza titolo** (volumi, attività, pagine in più, in una delle due lingue): per il sito non esistono. `astro.config.mjs` le
  elenca a ogni costruzione (`vociSenzaTitolo`), toglie la pagina dal sito pubblicato e dalla sitemap e scrive un avviso `[voci]` nel
  registro; `src/lib/voci.ts` le toglie da elenchi, homepage, feed e cambio lingua (la bandierina porta alla home dell'altra lingua).
  In locale (`npm run dev`) la pagina vuota si vede ancora: sparisce solo nel sito costruito.
- **Cartelle dei file** (10 dicembre 2026, chiesto da Luigi): i file nuovi vanno in cartelle per sezione: `img/volumi`, `img/attivita`,
  `img/call`, `img/home`, `img/loghi`, `img/comunicati`, `img/pagine`, `team`, `pdf/volumi`, `pdf/attivita`, `pdf/calls`, `pdf/comunicati`
  (`media_folder` sul campo; in Volumi, Attività, Call, Pagine in più e Team anche sulla sezione, così nell'archivio dei file del pannello
  compaiono come cartelle con il nome della sezione). I file caricati prima restano dove sono: non spostarli, cambierebbero indirizzo.
  Provato dal vivo solo il caricamento dall'archivio nella cartella Volumi, non il caricamento da dentro una voce nelle cartelle nuove.
- `output.omit_empty_optional_fields: true`: i campi facoltativi vuoti non vengono scritti nei file.
- `astro.config.mjs` ha un piccolo plugin (`immaginiAssolute`) che aggiunge «/» alle immagini scritte a mano nel testo senza barra iniziale.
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

Il sito e il pannello sono pronti; restano questi controlli e queste scelte.

1. **Prove dal vivo del 10 dicembre 2026** (sull'anteprima, voci «PROVA COLLAUDO» create come bozza e cancellate: nessun file, ramo o
   richiesta rimasti, nessuna pubblicazione):
   - volume nuovo con numero 99 → i file si chiamano `vol-99.md` nelle due lingue: il modello del nome funziona;
   - Homepage: «Salva» resta spento se non si cambia nulla. Cambiando una parola, il pannello toglie dai due file anche i campi
     facoltativi vuoti (`"voce": ""`, `"link": ""`, `"items": []`): il sito costruito resta identico, cambia solo la parola toccata;
   - Call: cambia solo la riga toccata;
   - attività con immagine e PDF: voce, immagine e PDF finiscono in **un solo commit** (nessun commit separato di caricamento);
     un PNG di 3,3 MB e 2400 px diventa WebP di 24 KB e 2000 px; nomi senza spazi né accenti; cartelle giuste
     (`public/img/attivita`, `public/pdf/attivita`); il PDF compare solo sulla pagina italiana, la copertina in tutte e due.
   **Falla trovata e chiusa dal lato del sito**: «Salva» (bozza) accetta campi obbligatori vuoti. Con l'inglese attivo ma non
   compilato nasce un file inglese con `title: ''`; un volume si salva senza copertina (`cover: ''`). A Luigi «Pubblica» ha mostrato
   degli errori (da capire quali: se il pannello blocca davvero la pubblicazione di una voce con l'inglese vuoto non è stato provato).
   Rimedio: **una voce senza titolo per il sito non esiste** (vedi «Com'è fatto»).
2. **Scelte di Luigi (10 dicembre 2026)**: i campi «Scritta del link» dei riquadri **restano**; avviso email di Cloudflare sì, ma
   verso l'organizzazione Maydan: fatto (vedi «In sospeso»).
3. **Chiamate a GitHub e Cloudflare** (Luigi le vuole al minimo quando il sito è online). Misurato: le bozze non costruiscono nulla;
   ogni pubblicazione è un commit e una costruzione, file caricati dentro la voce compresi (stesso commit).
   Caricare o cancellare un file dall'**archivio dei file** del pannello (icona delle foto, fuori da una voce) fa un commit diretto
   su `cms-integration`: dal 10 dicembre quei due messaggi (`uploadMedia`, `deleteMedia`) iniziano con `[skip ci]` e Cloudflare
   non costruisce (provato: nessun controllo Cloudflare sui due commit). Il file va online alla prima pubblicazione vera.
   **Attenzione**: Cloudflare salta la costruzione anche se `[skip ci]` compare nel testo di un nostro commit: non scriverlo nei messaggi.
4. Redattori: Luigi li aggiunge come amministratori della newsletter `maydan` su e-newsletter. Guida per la redazione (vedi «In sospeso»).

Come provare il pannello da una sessione di Claude: il browser interno non supporta il lavoro sui file locali e non ha l'accesso;
funziona lo strumento «Control Chrome» sul Chrome di Luigi (aprire `…/admin/`, leggere e cliccare con JavaScript), se lui è già entrato.
Dopo ogni salvataggio: `git fetch --prune origin` e guardare rami `origin/cms/…` e `git log origin/cms-integration`.
La scheda di Chrome deve restare in primo piano: se è nascosta, finestre e salvataggi del pannello restano a metà.
Scartare la bozza di Homepage o Call: menu ⋮ della voce → «Scarta». Attenzione: accanto a «Salva» c'è «Pubblica».

## Da fare al passaggio su maydan.it (in quest'ordine)

Controlli rifatti il 10 dicembre 2026 sul ramo com'è oggi: confronto dei testi (16 differenze, quelle approvate), lingue, `robots.txt`,
sitemap (113 pagine, le 10 mancanti hanno il redirect 301), titoli/descrizioni/canonical/lingua identici sulle 114 pagine comuni.
Unica differenza di testata: `/it/comunicato/` non dichiara più la versione inglese `/en/comunicato/`, che non esiste (online è un errore).
L'unione con `main` non ha conflitti; l'email di Viola Pacini è la stessa online, su `main` e qui.
Il repository passerà all'organizzazione `RivistaMaydan` **dopo** la messa online (deciso da Luigi).

Prima: avvisare la redazione di non usare il pannello durante il passaggio; controllare che non ci siano bozze aperte (`git branch -r | grep cms/`).

1. Portare su `cms-integration` eventuali novità di `main` (`git log origin/cms-integration..origin/main`).
2. Rifare i controlli sul ramo aggiornato: `npm run build` nei due progetti, `python3 scripts/confronta-testi.py ~/Sites/maydan/dist dist`
   (devono restare solo le differenze approvate), `node scripts/controlla-lingue.cjs`, e a mano: `dist/sitemap-0.xml`, `robots.txt`,
   `public/_redirects`, canonical e hreflang di due o tre pagine.
3. In `config.yml` il `branch` del backend diventa `main` (nello stesso commit che si unisce).
4. Regola GitHub «Protect main»: **fatto il 10 dicembre 2026**. L'app «Maydan redazione» è tra le eccezioni (bypass «Always allow»), così
   il pannello può pubblicare su `main` senza richiesta approvata; deciso da Luigi. «Proteggi la storia del sito» (niente cancellazioni
   né force-push) non ha eccezioni e vale anche per l'app.
5. Unire `cms-integration` in `main` (PR #1 su GitHub): Cloudflare pubblica maydan.it. Su `/` c'è già una regola del dominio verso `/it/`.
6. In `~/Sites/maydan-cms-auth/wrangler.toml` cambiare `PANNELLO_REDAZIONE`, `LOGO_URL`, `SITO_URL` verso https://maydan.it/… e ripubblicare il worker.
   In `src/layouts/Layout.astro` `PAGINA_ACCESSO` resta l'indirizzo del worker.
7. Subito dopo, su maydan.it: home it/en, un volume, un'attività, Contatti (modulo MailerLite), la 404, due redirect vecchi
   (`/it/call-e-linee-guida/vol-4`, `/it/comitato-editoriale/archivio-2023`), `sitemap-index.xml`, `robots.txt`, assenza di `noindex`
   sulle pagine pubbliche; poi un accesso al pannello e una pubblicazione di prova (creare e cancellare).
8. Search Console (proprietà maydan.it da aggiungere: serve chi gestisce il DNS): inviare la sitemap e tenere d'occhio per qualche settimana
   pagine non trovate e posizione per «maydan».

Se qualcosa va storto: su GitHub annullare l'unione (revert della PR) riporta online il sito vecchio; il worker si rimette com'era con i tre valori di prima.

## Newsletter e Google

- L'iscrizione ufficiale oggi è **MailerLite** (modulo `PC44y2` in `src/components/Contatti.astro`, script in `Layout.astro`). Resta com'è: non toglierlo senza che Luigi lo chieda.
  Sul sito non c'è nessun form «contattaci» (quello vecchio è stato tolto): la pagina Contatti ha solo indirizzi email.
- Il form nuovo su e-newsletter (`newsletter.maydan.it`) non è ancora adottato da Maydan, ma è già indicizzato su Google e compare primo per «newsletter maydan».
  La soluzione (interruttore «Visibile sui motori di ricerca» per newsletter) è lavoro del repository e-newsletter (`~/Sites/AWS_Newsletter`), non di questo.
  Al lancio del form nuovo qui si sostituisce il modulo MailerLite.
- Il piè di pagina ha il credito «Sito creato con e-newsletter» (senza il nome di Luigi, tolto il 10 dicembre 2026 su sua richiesta).

## In sospeso

- Avviso email di Cloudflare quando una costruzione fallisce: **attivo dal 10 dicembre 2026**. Account `maydan-gestionale` → Notifications →
  «Costruzione del sito fallita (maydan-website)»: tipo Pages «Project updates», evento «Deployment failed», ambienti Production e Preview,
  email all'indirizzo con cui Maydan è iscritta a Cloudflare (non a quello personale di Luigi). Provato lo stesso giorno con una
  costruzione fatta fallire apposta su un ramo di prova (poi cancellato): l'email è arrivata.
- **Documentazione rifatta il 10 dicembre 2026**: nel repository `guida-redazione.md` (per la redazione), `documentazione.md` e `README.md`
  (tecniche). I documenti ufficiali stanno nella cartella Drive «Sito Maydan» come file Word: le versioni aggiornate sono in
  `documenti-drive/` (cartella locale, fuori da git) e vanno caricate da Luigi sul Drive: «Manuale del CMS di Maydan» (redazione, stesso
  testo di `guida-redazione.md`), «Manuale Amministratore — Maydan CMS» (v2.0), «Documentazione Infrastruttura Email e Web» (ritoccata).
  Da togliere dal Drive perché superati: «Guida alla Gestione del Sito Maydan» (prima del CMS), il doppione `MANUALE-ADMIN-MAYDAN.md`,
  «strutture directory sito maydan». Se cambia il pannello, aggiornare guida e manuale insieme (`documenti-drive/sorgenti/*.md` → Word con pandoc).
- Il repository resta per ora sull'account personale di Luigi; un giorno, dopo averne parlato con Maydan, passerà all'organizzazione GitHub `RivistaMaydan`
  (allora: `repo:` in `config.yml`, autorizzazione GitHub di Cloudflare Pages, trasferimento della GitHub App).
