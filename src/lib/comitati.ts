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
