// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import sitemap from "@astrojs/sitemap";
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Un'immagine scritta a mano nel testo senza «/» iniziale (es. ![foto](foto.jpg)) farebbe fallire
// la costruzione del sito: qui l'indirizzo viene completato con «/» (se il file manca, resta solo un'immagine rotta).
function immaginiAssolute() {
  const visita = (nodo) => {
    if (nodo.type === 'image' && nodo.url && !/^(\/|https?:|data:|#)/i.test(nodo.url)) {
      nodo.url = '/' + nodo.url.replace(/^(\.{1,2}\/)+/, '');
    }
    (nodo.children || []).forEach(visita);
  };
  return (albero) => visita(albero);
}

// Voci senza titolo (volumi, attività, pagine in più): per il sito non esistono.
// Il pannello lascia salvare una voce con il titolo vuoto, per esempio l'inglese dimenticato e non spento con
// «Disabilita Inglese». Qui si prepara l'elenco a ogni costruzione: quelle pagine vengono tolte dal sito pubblicato
// e dalla sitemap; elenchi, homepage, feed e cambio lingua le saltano (src/lib/voci.ts).
function vociSenzaTitolo() {
  const radice = fileURLToPath(new URL('./src/pages/', import.meta.url));
  const vuote = [];
  for (const lingua of ['it', 'en']) {
    for (const cartella of ['pubblicazioni', 'attivita', 'pagine']) {
      const dir = path.join(radice, lingua, cartella);
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const testata = fs.readFileSync(path.join(dir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
        const riga = testata && testata[1].match(/^title:[ \t]*(.*)$/m);
        const titolo = riga ? riga[1].trim().replace(/^(['"])(.*)\1$/, '$2').trim() : '';
        if (!titolo) vuote.push(`${lingua}/${cartella}/${file}`);
      }
    }
  }
  return vuote;
}
const VOCI_VUOTE = vociSenzaTitolo();
const INDIRIZZI_VUOTI = VOCI_VUOTE.map((v) => '/' + v.replace(/\.md$/, '/'));

function senzaVociVuote() {
  return {
    name: 'senza-voci-vuote',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        for (const indirizzo of INDIRIZZI_VUOTI) {
          fs.rmSync(new URL('.' + indirizzo, dir), { recursive: true, force: true });
          logger.warn(`[voci] ${indirizzo} non pubblicata: la voce non ha il titolo`);
        }
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://maydan.it',
  markdown: { remarkPlugins: [immaginiAssolute] },
  vite: { define: { __VOCI_VUOTE__: JSON.stringify(VOCI_VUOTE) } },
  integrations: [react(), sitemap({
    filter: (page) => page !== 'https://maydan.it/' && !INDIRIZZI_VUOTI.some((v) => page.endsWith(v)),
  }), senzaVociVuote()],
  i18n: {
    defaultLocale: "it",
    locales: ["it", "en"],
    routing: {
      prefixDefaultLocale: true
    }
  }
});