// Una sola regola per l'ordine dei volumi, usata da homepage («ultimo volume»), elenco «Numeri» e feed RSS.
// Conta prima il numero del volume (campo «Numero», altrimenti il numero nel nome del file o nel titolo);
// a parità o in mancanza del numero, la data di uscita, e senza data il primo gennaio dell'anno.

export interface VolumeFm {
	title?: string;
	date?: string | Date;
	year?: string | number;
	numero?: number | string;
}

export function numeroVolume(fm: VolumeFm, slug = ""): number {
	const n = Number(fm.numero);
	if (Number.isFinite(n) && n > 0) return n;
	const m = slug.match(/(\d+)/) || String(fm.title || "").match(/(\d+)/);
	return m ? Number(m[1]) : 0;
}

// La data come numero (millisecondi); 0 se non c'è né data né anno leggibile
export function tempoVolume(fm: VolumeFm): number {
	if (fm.date) {
		const d = fm.date instanceof Date ? fm.date : new Date(fm.date);
		if (!Number.isNaN(d.getTime())) return d.getTime();
	}
	const anno = String(fm.year ?? "").match(/\d{4}/);
	return anno ? Date.UTC(Number(anno[0]), 0, 1) : 0;
}

// Per sort(): il più recente per primo
export function piuRecentePrima(a: { fm: VolumeFm; slug: string }, b: { fm: VolumeFm; slug: string }): number {
	const na = numeroVolume(a.fm, a.slug);
	const nb = numeroVolume(b.fm, b.slug);
	if (na && nb && na !== nb) return nb - na;
	return tempoVolume(b.fm) - tempoVolume(a.fm) || nb - na || b.slug.localeCompare(a.slug, undefined, { numeric: true });
}
