// I riquadri della homepage: nel CMS (Homepage → Riquadri) si sceglie il contenuto,
// e titolo, immagine, testo e link arrivano da soli dalla pagina scelta.
// Tipi: «volume» (vuoto = l'ultimo volume pubblicato), «attivita», «personalizzato» (tutto scritto a mano).

type Lang = "it" | "en";

interface Fm {
	title?: string;
	description?: string;
	date?: string;
	year?: string;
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
	it: import.meta.glob<Md>("../pages/it/pubblicazioni/*.md", { eager: true }),
	en: import.meta.glob<Md>("../pages/en/pubblicazioni/*.md", { eager: true }),
};
const attivita = {
	it: import.meta.glob<Md>("../pages/it/attivita/*.md", { eager: true }),
	en: import.meta.glob<Md>("../pages/en/attivita/*.md", { eager: true }),
};

const TESTI = {
	it: { volume: "Vai al numero", attivita: "Leggi tutto", altro: "Leggi tutto", copertina: (t: string) => `Copertina ${t}` },
	en: { volume: "Go to Issue", attivita: "Read more", altro: "Read more", copertina: (t: string) => `${t} cover` },
};

const slugOf = (path: string) => path.split("/").pop()!.replace(/\.md$/, "");

function trova(files: Record<string, Md>, slug?: string) {
	const voci = Object.entries(files).map(([path, md]) => ({ slug: slugOf(path), fm: md.frontmatter }));
	if (slug) return voci.find((v) => v.slug === slug);
	// Nessuna scelta: il più recente (data di uscita, poi anno, poi nome del file)
	const chiave = (v: (typeof voci)[number]) => `${v.fm.date || v.fm.year || ""} ${v.slug}`;
	return voci.sort((a, b) => chiave(b).localeCompare(chiave(a), undefined, { numeric: true }))[0];
}

export function riquadriHome(riquadri: Riquadro[] | undefined, lang: Lang): Card[] {
	const t = TESTI[lang];
	const cards: Card[] = [];
	for (const r of riquadri || []) {
		if (r.tipo === "volume") {
			const v = trova(volumi[lang], r.voce);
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
			const a = r.voce ? trova(attivita[lang], r.voce) : undefined;
			if (!a) continue;
			cards.push({
				tipo: r.tipo,
				title: a.fm.title || "",
				image: a.fm.cover,
				image_alt: a.fm.title || "",
				description: a.fm.description,
				link: `/${lang}/attivita/${a.slug}`,
				link_label: r.etichetta || t.attivita,
			});
		} else {
			cards.push({
				tipo: "personalizzato",
				title: r.title || "",
				image: r.image,
				image_alt: r.image_alt || r.title || "",
				description: r.description,
				link: r.link,
				link_label: r.link_label || t.altro,
			});
		}
	}
	return cards;
}

// I link scelti nel CMS sono salvati come nome della pagina (uguale nelle due lingue):
// l'indirizzo completo si costruisce qui. Un indirizzo già completo (/… o https://…) resta com'è.
export function linkVoce(voce: string | undefined, sezione: "attivita" | "pagine" | "pubblicazioni", lang: Lang): string {
	if (!voce) return "";
	return voce.startsWith("/") || /^https?:/.test(voce) ? voce : `/${lang}/${sezione}/${voce}`;
}
