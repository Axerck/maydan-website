// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import sitemap from "@astrojs/sitemap";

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

// https://astro.build/config
export default defineConfig({
  site: 'https://maydan.it',
  markdown: { remarkPlugins: [immaginiAssolute] },
  integrations: [react(), sitemap({
    filter: (page) => page !== 'https://maydan.it/',
  })],
  i18n: {
    defaultLocale: "it",
    locales: ["it", "en"],
    routing: {
      prefixDefaultLocale: true
    }
  }
});