import structure from "../data/structure.json";

// I comitati della redazione (CMS: Struttura redazione). Il comitato corrente è quello con l'anno più recente,
// non il primo della lista: così con «Duplica» basta cambiare l'anno nella copia e il vecchio diventa passato.
import team from "../data/team.json";

// Un comitato duplicato senza cambiare l'anno: vale il primo con quell'anno (niente comitato doppio in archivio)
const anni = new Set<string>();
const unici = structure.boards.filter((b) => {
	const anno = String(b.year);
	if (anni.has(anno)) {
		console.warn(`[struttura] due comitati con l'anno ${anno}: il secondo è ignorato`);
		return false;
	}
	anni.add(anno);
	return true;
});
// Persone citate in un comitato ma assenti (o rinominate) in Team: non compaiono sul sito, lo segnaliamo nella costruzione
const indirizzi = new Set(team.members.map((m) => m.slug));
for (const b of unici)
	for (const g of b.groups ?? [])
		for (const m of g.members ?? [])
			if (m.slug && m.slug !== "-" && !indirizzi.has(m.slug)) console.warn(`[struttura] comitato ${b.year}, «${g.title}»: «${m.slug}» non è in Team`);

export const comitati = [...unici].sort((a, b) => Number(b.year) - Number(a.year));
export const corrente = comitati[0];
export const passati = comitati.slice(1);

// ---- Il ruolo di una persona, preso dai comitati (CMS: Struttura redazione) ----
// La pagina personale non usa più un ruolo scritto a mano nella scheda del Team (restava indietro a ogni cambio
// di comitato): mostra il gruppo in cui la persona compare nel comitato più recente. Chi non è più nel comitato
// corrente mostra l'ultimo ruolo con gli anni in cui l'ha avuto, es. «Redazione (2021–2024)».
const RUOLI_EN: Record<string, string> = {
	"Direttore responsabile": "Editor-in-Chief",
	"Direttrice responsabile": "Editor-in-Chief",
	Vicedirettrice: "Deputy Editor",
	Vicedirettore: "Deputy Editor",
	Caporedattrice: "Managing Editor",
	Caporedattore: "Managing Editor",
	Redazione: "Editorial Board",
	Tesoriere: "Treasurer",
	Tesoriera: "Treasurer",
	Tirocinanti: "Interns",
	Collaboratori: "Collaborators",
	Collaboratrici: "Collaborators",
};

type Gruppo = { title: string; title_en?: string; members?: { slug: string }[] };
const gruppoDi = (comitato: { groups?: Gruppo[] }, slug: string) =>
	(comitato.groups ?? []).find((g) => (g.members ?? []).some((m) => m.slug === slug));

export interface Ruolo {
	/** Il nome del gruppo, nella lingua chiesta */
	titolo: string;
	/** true se la persona è nel comitato corrente */
	attuale: boolean;
	/** Anni in cui ha avuto questo ruolo, es. «2021–2024» o «2023» */
	anni: string;
	/** Pronto da mostrare: «Redazione» oppure «Redazione (2021–2024)» */
	testo: string;
}

export function ruoloDi(slug: string, lang: "it" | "en"): Ruolo | undefined {
	// Dal comitato più recente all'indietro: il primo in cui la persona compare
	const inizio = comitati.findIndex((c) => gruppoDi(c, slug));
	if (inizio < 0) return undefined;
	const gruppo = gruppoDi(comitati[inizio], slug)!;
	// Gli anni di fila, andando indietro, in cui è rimasta nello stesso gruppo
	let fine = inizio;
	while (fine + 1 < comitati.length && gruppoDi(comitati[fine + 1], slug)?.title === gruppo.title) fine++;
	const al = String(comitati[inizio].year);
	const dal = String(comitati[fine].year);
	const anni = dal === al ? al : `${dal}–${al}`;
	const titolo = lang === "en" ? gruppo.title_en || RUOLI_EN[gruppo.title] || gruppo.title : gruppo.title;
	const attuale = inizio === 0;
	return { titolo, attuale, anni, testo: attuale ? titolo : `${titolo} (${anni})` };
}
