// /llms-full.txt: ausführliche Textfassung für KI-Systeme, Ergänzung zu public/llms.txt.
// Wird beim Build aus den Datendateien erzeugt, damit Preise, Fragen, Zielgruppen und Bewertungen
// hier immer denselben Stand haben wie auf den Seiten:
//   src/data/preise.ts (Preistabellen), src/data/site.ts (Kontakt, allgemeine FAQ),
//   src/data/zielgruppen.ts (/fuer/<slug>), src/data/bewertungen.ts (/bewertungen),
//   src/data/abschluss.ts (Preise und Konditionen für /fuer/abschlussklassen).
//   src/data/staedte.ts liefert nur die Einträge der Stadtseiten /textildruck-<stadt> in der Seitenliste.
// Ausnahme: /fuer/abschlussklassen und /fuer/streetwear-brands haben eigene Seiten mit eigenen Inhalten und FAQ.
// Für streetwear-brands steht hier nur ein Verweis, damit keine abweichenden Aussagen entstehen.
// Für abschlussklassen steht ein kurzer Faktenblock aus src/data/abschluss.ts (dieselben Fakten wie "Kurz gesagt"
// auf der Seite: Preise brutto und netto, Design gratis, Bestätigung, Zahlung, Versand, Produktion, Stand).
// Preise: netto aus preise.ts, brutto rechnet diese Datei daneben aus (netto x 1,19, kaufmännisch auf Cent).
// Versand, Lieferzeit, Lieferländer und Zahlung: Entscheidungen des Inhabers vom 29.09.2026, Beträge und Länder
// wie im Kassen-Worker (westernprint-checkout, src/catalog.js SHIPPING). Versandkosten sind dort schon brutto.
import type { APIRoute } from 'astro';
import { site, faqs, oeffnungszeiten } from '../data/site';
import { STAND, tabellen, zusatz } from '../data/preise';
import { zielgruppen } from '../data/zielgruppen';
import { staedte } from '../data/staedte';
import { produktseiten } from '../data/produktseiten';
import { STAND as ABSCHLUSS_STAND, KLASSENPREIS_AB, modelle as abschlussModelle, zusatz as abschlussZusatz, VERSAND as ABSCHLUSS_VERSAND, PRODUKTION as ABSCHLUSS_PRODUKTION, ZAHLUNGSZIEL_TAGE, netto as abschlussNetto, euro as abschlussEuro, rechenbeispiel as abschlussBeispiel } from '../data/abschluss';
import { bewertungen, rezensionen } from '../data/bewertungen';
import { gitDates, formatDateDe } from '../lib/lastmod.mjs';

export const prerender = true;

const QUELLEN = [
  'src/pages/llms-full.txt.ts',
  'src/data/site.ts',
  'src/data/preise.ts',
  'src/data/zielgruppen.ts',
  'src/data/staedte.ts',
  'src/data/produktseiten.ts',
  'src/data/bewertungen.ts',
  'src/data/abschluss.ts',
];

/** "21.09.2026" -> "2026-09-21" */
const isoAusDe = (d: string) => {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : undefined;
};

// Stand der festen Texte in dieser Datei (Versand, Lieferung, Zahlung nach den Entscheidungen vom 29.09.2026).
const STAND_TEXTE = '2026-09-29';

// Letzte Aktualisierung wie Sitemap und Stand-Zeile: letzter Commit der Quelldateien.
// Ohne git der jüngste Datenstand (Bewertungen, Preise oder feste Texte), bewusst kein Builddatum.
function letzteAktualisierung(): string {
  const git = gitDates(QUELLEN)?.modified;
  const daten = [bewertungen.stand, isoAusDe(STAND), isoAusDe(ABSCHLUSS_STAND), STAND_TEXTE].filter((d): d is string => Boolean(d)).sort().at(-1);
  return formatDateDe(git ?? daten) ?? '';
}

// Indexierbare Seiten außerhalb von /fuer/<slug> (die stehen unter "Zielgruppen"). Ortsseiten zuerst.
// Neue Seite in der Sitemap? Hier eine Zeile ergänzen. /sample ist noindex und fehlt deshalb.
const SEITEN: [string, string][] = [
  ['/textildruck-oberhausen', 'Textildruck in Oberhausen: Adresse, Abholung und Ablauf vor Ort'],
  ['/textildruck-ruhrgebiet', 'Textildruck im Ruhrgebiet und in NRW: Entfernung und Lieferung für Essen, Duisburg, Mülheim, Bottrop und weitere Städte'],
  // Eigene Stadtseiten der Nachbarstädte (src/pages/textildruck-[stadt].astro, Texte in src/data/staedte.ts).
  ...staedte.map((st): [string, string] => [`/textildruck-${st.slug}`, `Textildruck für ${st.name}: ${st.llms}`]),
  ['/', 'Startseite'],
  ['/was-kostet-textildruck', 'Was kostet Textildruck: Preisbeispiele netto und brutto für 1, 10, 50, 100 und 200 Stück'],
  // Produktseiten mit Staffelpreisen (src/pages/[produkt]-bedrucken-lassen.astro, Texte in src/data/produktseiten.ts).
  ...produktseiten.map((pr): [string, string] => [`/${pr.slug}-bedrucken-lassen`, `${pr.name} bedrucken lassen: ${pr.llms}`]),
  ['/druckverfahren', 'Druckverfahren: DTF, DTG und Sublimation im Vergleich, Ausstattung der Produktion'],
  ['/grossauflagen', 'Großauflagen: Textildruck ab 50 Stück mit Staffelpreisen'],
  ['/textilien', 'Textilien: Sortiment und Marken'],
  ['/print-on-demand', 'Print-on-Demand: Fulfillment für Shopify-Shops'],
  ['/etsy-print-on-demand', 'Print-on-Demand für Etsy: Bestellungen aus Etsy-Shops drucken und neutral an die Käufer versenden, Etsy-Anbindung in Arbeit'],
  ['/b2b-partner', 'B2B-Partner: White-Label-Fulfillment für Shops ab 50 Bestellungen am Tag'],
  ['/shop', 'Shop: Textilien mit eigenem Motiv bedrucken, ab 1 Stück'],
  ['/bewertungen', 'Bewertungen: Google-Rezensionen von westernprint'],
  ['/pflege-bedruckter-textilien', 'Pflege bedruckter Textilien: Pflegeanleitung für DTF- und DTG-Drucke'],
  ['/versand', 'Versand und Zahlung: Versandkosten, Lieferländer und Lieferzeit, Abholung in Oberhausen, Zahlung über Mollie'],
  ['/ueber-uns', 'Über uns: westernprint und der Inhaber Bünyamin Dursun'],
  ['/kontakt', 'Kontakt: Angebot innerhalb von 24 Stunden an Werktagen'],
  ['/fuer', 'Für wen wir drucken: Übersicht aller Zielgruppen-Seiten'],
  ['/impressum', 'Impressum'],
  ['/datenschutz', 'Datenschutz'],
  ['/agb', 'AGB'],
  ['/widerruf', 'Widerruf'],
];

// Zielgruppen mit eigener Seite unter src/pages/fuer/ (wie der Filter in getStaticPaths von fuer/[slug].astro).
// Ihre sichtbaren Angebote und FAQ stehen dort, nicht in zielgruppen.ts. Darum hier kein Intro und keine FAQ aus zielgruppen.ts:
// für abschlussklassen der Faktenblock aus abschluss.ts (abschlussBlock), sonst nur ein Verweis.
const EIGENE_SEITE = new Set(['abschlussklassen', 'streetwear-brands']);

/** Reiner Text: HTML-Reste und doppelte Leerzeichen entfernen. */
const text = (t: string) => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
/** Tabellenzelle: senkrechte Striche maskieren. */
const zelle = (t: string) => text(t).replace(/\|/g, '\\|');
const url = (pfad: string) => `${site.url}${pfad}`;

// Brutto neben netto (Entscheidung des Inhabers vom 29.09.2026). Gerechnet wird in Cent, gerundet kaufmännisch.
const BETRAG = /(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})\s?€/g;
const euro = (cent: number) => `${Math.floor(cent / 100).toLocaleString('de-DE')},${String(cent % 100).padStart(2, '0')} €`;
/** Reine Nettoangabe: "ab 3,50 €" bleibt, ein angehängtes "netto" oder "(… brutto)" fällt weg. */
const nettoText = (p: string) => text(p).replace(/\s*\([^)]*brutto[^)]*\)/gi, '').replace(/\s+netto\b/gi, '').trim();
/** Netto -> brutto mit 19 % MwSt.: "ab 3,50 €" -> "ab 4,17 €", "17,90 €" -> "21,30 €". */
const bruttoText = (p: string) =>
  nettoText(p).replace(BETRAG, (_, ganz: string, cent: string) => euro(Math.floor(((Number(ganz.replace(/\./g, '')) * 100 + Number(cent)) * 119 + 50) / 100)));

// Versand und Lieferung. Beträge wie an der Kasse (brutto, nicht umrechnen), Länder wie SHIPPING im Kassen-Worker.
const LIEFERLAENDER = ['Deutschland', 'Österreich', 'Schweiz', 'Niederlande', 'Belgien', 'Luxemburg', 'Frankreich', 'Italien', 'Spanien', 'Polen', 'Dänemark', 'Tschechien'];
const aufzaehlung = (l: string[]) => `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`;
const VERSANDKOSTEN = 'Deutschland 4,90 €, Österreich, Schweiz und übrige Lieferländer 9,90 € (brutto, wie an der Kasse)';
const VERSANDFREI = 'Versandkostenfrei ab 500 € Warenwert (brutto), einheitlich für alle Lieferländer.';
const LIEFERZEIT = 'Von der Bestellung bis zur Lieferung vergehen bei Shop-Bestellungen, Einzelstücken und Samples 3 bis 5 Werktage, nach Deutschland wie ins Ausland.';

// Gesperrte Aussagen: ungeklärt oder nicht belegt. Auf ihren Seiten bleiben sie stehen,
// hier werden sie nicht weiterverbreitet. Absätze verlieren nur den betroffenen Satz,
// FAQ-Einträge entfallen ganz (sonst bleiben Antworten mit losen Bezügen wie "damit" zurück).
const GESPERRT: RegExp[] = [
  /wasch\w*[^.]*\b60\s*(°|grad)|\b60\s*(°|grad)[^.]*wasch/i, // Waschtemperatur 60 Grad
  /an den (messe)?stand\b/i, // Lieferung an den Messestand
  /fahren wir[^.]*selbst|bringen die teile/i, // Selbst zur Messe fahren, Teile an den Stand bringen
];
const gesperrt = (t: string) => GESPERRT.some((re) => re.test(t));
// Sätze trennen, ohne nach Abkürzungen wie "z. B." oder "ca." zu schneiden.
const ABKUERZUNG = /\b(z\. B|u\. a|d\. h|ca|bzw|inkl|zzgl|ggf|evtl|Nr)\.$/;
function saetze(t: string): string[] {
  const teile = text(t).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„"])/);
  const out: string[] = [];
  for (const teil of teile) {
    if (out.length && ABKUERZUNG.test(out[out.length - 1])) out[out.length - 1] += ` ${teil}`;
    else out.push(teil);
  }
  return out;
}
const absatz = (t: string) => saetze(t).filter((satz) => !gesperrt(satz)).join(' ');
const erlaubt = <T extends { q: string; a: string }>(liste: T[]) => liste.filter((f) => !gesperrt(`${f.q} ${f.a}`));

// Abschlussklassen: dieselben Fakten wie "Kurz gesagt" und die Preistabelle auf /fuer/abschlussklassen.
// Preise dort brutto (Privatkunden), netto daneben in Klammern. Versand ist hier ein Paketpreis für Aufträge auf Angebot,
// nicht der Versand der Shop-Kasse.
function abschlussBlock(): string[] {
  const e = (cent: number) => `${abschlussEuro(cent)} €`;
  const bn = (cent: number) => `${e(cent)} (${e(abschlussNetto(cent))})`;
  const b = abschlussBeispiel();
  const z: string[] = [
    `URL: ${url('/fuer/abschlussklassen')}`,
    '',
    `westernprint bedruckt Abschlusspullis, Abschluss-Hoodies und Klassen-T-Shirts per DTF-Druck in der eigenen Produktion in Oberhausen, mit Motto vorne und Namensliste hinten. ` +
      `Bestellung ab 1 Stück ohne Mindestmenge, Klassenpreis ab ${KLASSENPREIS_AB} Stück. Nachbestellungen ab 1 Stück zum Preis für 1 bis 9 Stück, die Druckdaten bleiben gespeichert.`,
    '',
    `Preise pro Stück, Stand ${ABSCHLUSS_STAND}, brutto inkl. 19 % MwSt., netto in Klammern. Sie gelten für alle Farben in XS bis XXL, inklusive Druck vorne (Motto) und hinten (Namensliste) und Design, zzgl. Versand. Größen ab 3XL und melierte Stanley/Stella-Farben (Heather) kosten etwas mehr, der Aufpreis steht im Angebot.`,
    '',
    `| Modell | 1 bis 9 Stück brutto (netto) | ab ${KLASSENPREIS_AB} Stück brutto (netto) |`,
    '| --- | --- | --- |',
  ];
  for (const m of abschlussModelle) z.push(`| ${zelle(`${m.brand} ${m.name}${m.artikel ? ` (${m.artikel})` : ''}`)} | ${bn(m.preis1bis9)} | ${bn(m.preisAb10)} |`);
  z.push(
    '',
    '- Design: Motto, Schriftzug und Namensliste setzt westernprint für Abschlussklassen kostenlos.',
    '- Gedruckt wird erst, wenn die Stufe Motto und Namensliste schriftlich bestätigt hat.',
    `- Zahlung: Rechnung der westernprint GmbH, Vorkasse per Überweisung, Zahlungsziel ${ZAHLUNGSZIEL_TAGE} Tage, gedruckt wird nach Zahlungseingang. Eine Person zahlt für die ganze Stufe. Bestellen und zahlen muss eine volljährige Person (z. B. Elternteil oder Lehrkraft) oder der Förderverein, die Rechnung geht auf Wunsch an Schule oder Förderverein.`,
    `- Produktion: ${ABSCHLUSS_PRODUKTION} nach schriftlicher Bestätigung und Zahlungseingang.`,
    `- Versand innerhalb Deutschlands: ${e(abschlussNetto(ABSCHLUSS_VERSAND.brutto))} netto (${e(ABSCHLUSS_VERSAND.brutto)} brutto) pro Paket, per DHL mit Sendungsnummer.`,
    `- Zusatzkosten: ${abschlussZusatz.map((x) => (x.brutto > 0 ? `${x.t} ${e(abschlussNetto(x.brutto))} netto (${e(x.brutto)} brutto)${x.einheit ? ` ${x.einheit}` : ''}` : `${x.t} ohne Aufpreis`)).join('; ')}.`,
    `- Rechenbeispiel: ${b.menge} x ${b.modell.brand} ${b.modell.name} zu ${e(b.modell.preisAb10)} = ${e(b.ware)}, plus Versand ${e(ABSCHLUSS_VERSAND.brutto)} = ${e(b.gesamt)}, also ${e(b.proPerson)} pro Person, Design inklusive (brutto).`,
    '',
  );
  return z;
}

function markdown(): string {
  const schnitt = bewertungen.schnitt.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const bewertungStand = formatDateDe(bewertungen.stand) ?? '';
  const bewertungSatz = `westernprint hat ${schnitt} von 5 Sternen bei ${bewertungen.anzahl} ${bewertungen.quelle}-Bewertungen (Stand ${bewertungStand}).`;
  const z: string[] = [];

  // Kopf
  z.push(
    `# ${site.legalName}: Textildruck und Print-on-Demand aus Oberhausen`,
    '',
    `> Ausführliche Textfassung von westernprint.de für KI-Systeme. Die Kurzfassung steht unter [llms.txt](${url('/llms.txt')}).`,
    '',
    `Letzte Aktualisierung: ${letzteAktualisierung()}`,
    '',
    '## Firma und Kontakt',
    '',
    // "2021" ist das Gründungsjahr von westernprint, nicht der GmbH: darum nicht direkt unter der Firmenzeile.
    '- westernprint gibt es seit 2021, gegründet von Bünyamin Dursun in Oberhausen',
    `- Firma: ${site.legalName}`,
    `- Adresse: ${site.address.street}, ${site.address.zip} ${site.address.city} (Marienviertel), ${site.address.country}`,
    '- Handelsregister: HRB 38060, Amtsgericht Duisburg',
    '- Geschäftsführer und Gründer: Bünyamin Dursun',
    `- Telefon: ${site.phone}`,
    `- WhatsApp: ${site.whatsapp}`,
    `- E-Mail: ${site.email}`,
    `- Website: ${site.url}`,
    `- Öffnungszeiten (Erreichbarkeit und Abholung): ${oeffnungszeiten.kurz}`,
    '',
  );

  // Produktion und Kennzahlen
  z.push(
    '## Produktion',
    '',
    'westernprint druckt in der eigenen Produktion in Oberhausen. Die Verfahren sind DTF und DTG, dazu Sublimation nur für Tassen und Accessoires. Textilien wie Trikots werden nicht sublimiert, sondern per DTF bedruckt. ' +
      'Für DTG setzt westernprint die Epson SureColor F2100 und F2200 ein. Die maximale DTG-Druckfläche beträgt 40 x 50 cm. ' +
      'Dunkle Textilien werden für DTG auf einer Pretreat-Maschine vorbehandelt und auf der Heißpresse fixiert. ' +
      'DTF-Transfers kommen auf der Heißpresse auf das Textil. ' +
      'Produziert wird in Oberhausen, versendet wird mit DHL und Sendungsnummer, deutschlandweit und ins europäische Ausland.',
    '',
    'Textilmarken: Stanley/Stella, Stedman, Build Your Brand und Urban Classics.',
    '',
    '## Kennzahlen',
    '',
    '- Über 80.000 belieferte Endkunden seit 2021. Das sind Endkunden der Partner-Shops (Print-on-Demand), die westernprint direkt beliefert hat.',
    '- Über 1 Mio. € Umsatz haben unsere Partner-Shops seit 2021 mit Produkten aus unserer Produktion gemacht.',
    `- ${bewertungSatz}`,
    '',
  );

  // Ablauf
  z.push(
    '## Ablauf und Lieferzeiten',
    '',
    '- Druck ab 1 Stück, Staffelpreise ab 10 Stück, Großauflagen ab 50 Stück.',
    '- Keine Einrichtungskosten. Mischgrößen ohne Aufpreis.',
    '- Angebot innerhalb von 24 Stunden an Werktagen.',
    '- Vor dem Druck kommt ein Korrekturabzug zur Freigabe.',
    '- Einzelstücke sind in 1 bis 3 Werktagen fertig. Serien brauchen 5 bis 7 Werktage nach Freigabe.',
    `- ${LIEFERZEIT}`,
    '- Druckdaten bleiben für Nachbestellungen gespeichert.',
    '',
    '## Versand und Zahlung',
    '',
    `- Versandkosten: ${VERSANDKOSTEN}.`,
    `- ${VERSANDFREI}`,
    `- Lieferländer für Shop-Bestellungen und Einzelstücke: ${aufzaehlung(LIEFERLAENDER)}. Bei Lieferungen in die Schweiz können Einfuhrabgaben anfallen, die der Empfänger trägt.`,
    `- Versand mit DHL und Sendungsnummer oder kostenlose Abholung in Oberhausen. Details: [Versand und Zahlung](${url('/versand')})`,
    '- Zahlung über den Zahlungsdienstleister Mollie. Die verfügbaren Zahlungsarten werden an der Kasse angezeigt.',
    '',
    '## Print-on-Demand für Shopify',
    '',
    'westernprint bindet Shopify-Shops über die eigene App "westernprint POD" an. Die Installation der App ist kostenlos. ' +
      'Print-on-Demand-Bestellungen werden in 1 bis 3 Werktagen produziert und versendet und sind 3 bis 5 Werktage nach der Bestellung beim Endkunden, in Deutschland, Österreich, der Schweiz und der übrigen EU. ' +
      `App: [westernprint POD im Shopify App Store](https://apps.shopify.com/pod-westerprint). Mehr dazu: [Print-on-Demand](${url('/print-on-demand')})`,
    '',
  );

  // Preise
  z.push(
    '## Preise',
    '',
    `Alle Preise netto zzgl. 19 % MwSt. und daneben brutto inkl. 19 % MwSt., Stand ${STAND}. Ein Druck vorne, Textil inklusive. Großer Rückendruck bis 30 x 40 cm statt vorne: bis 25 Stück gleich, ab 50 Stück 1,00 €, ab 100 Stück 1,50 € mehr. ` +
      `Quelle: [Was kostet Textildruck](${url('/was-kostet-textildruck')})`,
    '',
  );
  for (const t of tabellen) {
    z.push(`### ${text(t.t)}`, '', text(t.d), '', '| Menge | Preis pro Stück netto (zzgl. MwSt.) | Preis pro Stück brutto (inkl. MwSt.) |', '| --- | --- | --- |');
    for (const [menge, preis] of t.zeilen) z.push(`| ${zelle(menge)} | ${zelle(nettoText(preis))} | ${zelle(bruttoText(preis))} |`);
    z.push('');
  }
  // Versand separat unter der Tabelle: Die Versandkosten sind schon brutto (istBrutto in preise.ts) und werden nicht umgerechnet.
  const zusatzOhneVersand = zusatz.filter((x) => !(x.istBrutto || /versand/i.test(x.t)));
  z.push(`### Zusatzleistungen (Stand ${STAND})`, '', '| Leistung | Preis netto (zzgl. MwSt.) | Preis brutto (inkl. MwSt.) | Hinweis |', '| --- | --- | --- | --- |');
  for (const x of zusatzOhneVersand) z.push(`| ${zelle(x.t)} | ${zelle(nettoText(x.p))} | ${zelle(bruttoText(x.p))} | ${zelle(x.d)} |`);
  z.push('', `Versandkosten: ${VERSANDKOSTEN}. ${VERSANDFREI} Die Abholung in Oberhausen ist kostenlos.`, '');

  // Pflege
  z.push(
    '## Pflege bedruckter Textilien',
    '',
    `30 Grad waschen, auf links gedreht, kein Weichspüler, nicht in den Trockner. Ausführlich: [Pflege bedruckter Textilien](${url('/pflege-bedruckter-textilien')})`,
    '',
  );

  // Allgemeine FAQ
  z.push('## Häufige Fragen', '');
  for (const f of erlaubt(faqs)) z.push(`### ${text(f.q)}`, '', text(f.a), '');

  // Seiten: jede indexierbare Seite mit einer Zeile Zweck, die Ortsseiten zuerst.
  z.push('## Seiten', '');
  for (const [pfad, zweck] of SEITEN) z.push(`- [${zweck.split(':')[0]}](${url(pfad)})${zweck.includes(':') ? `:${zweck.slice(zweck.indexOf(':') + 1)}` : ''}`);
  z.push('');

  // Zielgruppen
  z.push('## Zielgruppen', '', `Jede Zielgruppe hat eine eigene Seite. Übersicht: [Für wen wir drucken](${url('/fuer')})`, '');
  for (const g of zielgruppen) {
    if (g.slug === 'abschlussklassen') {
      z.push(`### ${text(g.name)}`, '', ...abschlussBlock());
      continue;
    }
    if (EIGENE_SEITE.has(g.slug)) {
      z.push(`### ${text(g.name)}`, '', `Alle Angaben und häufigen Fragen stehen auf der eigenen Seite: ${url(`/fuer/${g.slug}`)}`, '');
      continue;
    }
    z.push(`### ${text(g.name)}`, '', `URL: ${url(`/fuer/${g.slug}`)}`, '', absatz(g.intro), '');
    for (const f of erlaubt(g.faqs)) z.push(`#### ${text(f.q)}`, '', text(f.a), '');
  }

  // Bewertungen
  z.push(
    '## Bewertungen',
    '',
    `${bewertungSatz} Alle Rezensionen stehen öffentlich im [Google-Unternehmensprofil](${bewertungen.profilUrl}). ` +
      `Eine Auswahl steht unter [westernprint.de/bewertungen](${url('/bewertungen')}). Gekürzte Zitate sind mit […] gekennzeichnet.`,
    '',
  );
  for (const r of rezensionen) {
    z.push(`### ${text(r.name)}${r.rolle ? ` (${text(r.rolle)})` : ''}`, '', `> ${text(r.text)}${r.gekuerzt ? ' […]' : ''}`, '');
  }

  return z.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

export const GET: APIRoute = () =>
  new Response(markdown(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
