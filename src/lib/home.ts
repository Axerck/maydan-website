// I riquadri della homepage: nel CMS (Homepage → Riquadri) si sceglie il contenuto,
// e titolo, immagine, testo e link arrivano da soli dalla pagina scelta.
// Tipi: «volume» (vuoto = l'ultimo volume pubblicato), «attivita», «personalizzato» (tutto scritto a mano).

import { piuRecentePrima } from "./volumi";
import { senzaVuote, vuota } from "./voci";
import team from "../data/team.json";

type Lang = "it" | "en";

interface Fm {
	title?: string;
	description?: string;
	date?: string | Date;
	year?: string;
	numero?: number;
	cover?: string;
	// Versione su misura per il riquadro della homepage (facoltativa, solo volumi)
	homepage?: { titolo?: string; immagine?: string; alt?: string; descrizione?: string };
}
type Md = { frontmatter: Fm };

export interface Riquadro {
	tipo: "volume" | "attivita" | "personalizzato";
	voce?: string;
	etichetta?: string;
	title?: string;
	image?: string;
	image_alt?: string;
	description?: string;
	link?: string;
	link_label?: string;
}

export interface Card {
	tipo: Riquadro["tipo"];
	title: string;
	image?: string;
	image_alt: string;
	description?: string;
	link?: string;
	link_label: string;
}

const volumi = {
	it: senzaVuote(import.meta.glob<Md>("../pages/it/pubblicazioni/*.md", { eager: true })),
	en: senzaVuote(import.meta.glob<Md>("../pages/en/pubblicazioni/*.md", { eager: true })),
};
const attivita = {
	it: senzaVuote(import.meta.glob<Md>("../pages/it/attivita/*.md", { eager: true })),
	en: senzaVuote(import.meta.glob<Md>("../pages/en/attivita/*.md", { eager: true })),
};

const TESTI = {
	it: { volume: "Vai al numero", attivita: "Leggi tutto", altro: "Leggi tutto", copertina: (t: string) => `Copertina ${t}` },
	en: { volume: "Go to Issue", attivita: "Read more", altro: "Read more", copertina: (t: string) => `${t} cover` },
};

const pagine = {
	it: senzaVuote(import.meta.glob("../pages/it/pagine/*.md")),
	en: senzaVuote(import.meta.glob("../pages/en/pagine/*.md")),
};
// Tutte le pagine inglesi (solo i nomi dei file): servono a sapere se di una pagina italiana esiste la traduzione
const pagineEn = Object.keys(import.meta.glob("../pages/en/**/*.{astro,md}")).filter((p) => !vuota(p));

const slugOf = (path: string) => path.split("/").pop()!.replace(/\.md$/, "");

function elenco(files: Record<string, Md>) {
	return Object.entries(files).map(([path, md]) => ({ slug: slugOf(path), fm: md.frontmatter }));
}
const trova = (files: Record<string, Md>, slug?: string) => (slug ? elenco(files).find((v) => v.slug === slug) : undefined);
// L'ultimo volume: stessa regola dell'elenco «Numeri» e del feed (src/lib/volumi.ts)
const ultimoVolume = (lang: Lang) => elenco(volumi[lang]).sort(piuRecentePrima)[0];

export function riquadriHome(riquadri: Riquadro[] | undefined, lang: Lang): Card[] {
	const t = TESTI[lang];
	const cards: Card[] = [];
	for (const r of riquadri || []) {
		if (r.tipo === "volume") {
			// Nessuna scelta, o volume scelto che non esiste più: l'ultimo volume
			const v = trova(volumi[lang], r.voce) || ultimoVolume(lang);
			if (!v) continue;
			const title = v.fm.homepage?.titolo || v.fm.title || "";
			cards.push({
				tipo: r.tipo,
				title,
				image: v.fm.homepage?.immagine || v.fm.cover,
				image_alt: v.fm.homepage?.alt || t.copertina(title),
				description: v.fm.homepage?.descrizione || v.fm.description,
				link: `/${lang}/pubblicazioni/${v.slug}`,
				link_label: r.etichetta || t.volume,
			});
		} else if (r.tipo === "attivita") {
			// Attività non tradotta: sulla home inglese compare quella italiana (e il link porta alla pagina italiana)
			const a = trova(attivita[lang], r.voce) || trova(attivita.it, r.voce);
			if (!a || !r.voce) continue;
			cards.push({
				tipo: r.tipo,
				title: a.fm.title || "",
				image: a.fm.cover,
				image_alt: a.fm.title || "",
				description: a.fm.description,
				link: linkVoce(a.slug, "attivita", lang),
				link_label: r.etichetta || t.attivita,
			});
		} else {
			cards.push({
				tipo: "personalizzato",
				title: r.title || "",
				image: r.image,
				image_alt: r.image_alt || r.title || "",
				description: r.description,
				link: linkLocale(r.link, lang),
				link_label: r.link_label || t.altro,
			});
		}
	}
	return cards;
}

// I link scelti nel CMS sono salvati come nome della pagina (uguale nelle due lingue):
// l'indirizzo completo si costruisce qui. Un indirizzo già completo (/… o https://…) segue la regola di linkLocale.
// Se la pagina non è tradotta, chi legge in inglese viene mandato a quella italiana invece che a un errore 404.
const SEZIONI = { attivita, pubblicazioni: volumi, pagine } as Record<string, Record<Lang, Record<string, unknown>>>;

export function linkVoce(voce: string | undefined, sezione: "attivita" | "pagine" | "pubblicazioni", lang: Lang): string {
	if (!voce) return "";
	if (voce.startsWith("/") || /^https?:/.test(voce)) return linkLocale(voce, lang) || "";
	const esiste = (l: Lang) => Object.keys(SEZIONI[sezione][l]).some((p) => slugOf(p) === voce);
	return `/${lang === "en" && !esiste("en") ? "it" : lang}/${sezione}/${voce}`;
}

// Un link interno scritto una volta sola in italiano (/it/…): sulle pagine inglesi diventa /en/… se quella pagina esiste.
export function linkLocale(link: string | undefined, lang: Lang): string | undefined {
	if (!link || lang !== "en" || !link.startsWith("/it/")) return link;
	const resto = link.slice(4).replace(/[?#].*$/, "").replace(/\/+$/, "");
	const base = `../pages/en/${resto}`;
	const cartella = base.slice(0, base.lastIndexOf("/"));
	const tradotta =
		resto === "" ||
		pagineEn.some((p) => p === `${base}.md` || p === `${base}.astro` || p === `${base}/index.astro`) ||
		// profili del comitato editoriale: una pagina per persona, generata da [slug].astro
		(pagineEn.includes(`${cartella}/[slug].astro`) && team.members.some((m) => m.slug === resto.split("/").pop()));
	return tradotta ? `/en/${link.slice(4)}` : link;
}
