// Voci senza titolo: per il sito non esistono.
// Il pannello lascia salvare una voce con il titolo vuoto (succede se si dimentica l'inglese senza spegnerlo
// con «Disabilita Inglese»). L'elenco di queste voci è preparato in astro.config.mjs a ogni costruzione:
// lì vengono tolte dal sito pubblicato e dalla sitemap; qui si tolgono da elenchi, homepage, feed e cambio lingua.
declare const __VOCI_VUOTE__: string[];
const VUOTE: string[] = typeof __VOCI_VUOTE__ === "undefined" ? [] : __VOCI_VUOTE__;

/** `percorso` è il file della voce (es. «../pages/en/attivita/nome.md» o il percorso completo). */
export const vuota = (percorso: string | undefined) => !!percorso && VUOTE.some((v) => percorso.replace(/\\/g, "/").endsWith("/pages/" + v));

/** Toglie le voci senza titolo da un elenco fatto con import.meta.glob. */
export function senzaVuote<T>(files: Record<string, T>): Record<string, T> {
	return Object.fromEntries(Object.entries(files).filter(([percorso]) => !vuota(percorso)));
}
