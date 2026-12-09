# Klara Weber — Website-Entwurf (Systemische Beratung, Ticketshop & Natur-Resilienz)

Frischer, moderner und professioneller Website-Entwurf in **Petrol, Grün & Weiß** (HTML5, Vanilla CSS, Vanilla JS) für Klara Weber in Trier & Umgebung – inklusive interaktivem **Ticketshop nach dem Prinzip „Erst buchen, dann Termin wählen“**.

## Enthaltene Seiten
1. **Startseite** (`#start`) – Moderner Editorial-Einstieg, Nutzen, 5-Angebotsübersicht, Über-mich-Teaser, Buchungsablauf & CTA.
2. **Einzelberatung & Mama-Sprechstunde** (`#einzelberatung`) – Walk & Talk, aufsuchende Begleitung, Online-Mama-Sprechstunde & FAQ.
3. **Gruppen & Formate** (`#gruppen`) – Business Soul Circle, Mama-(T)Räume & B2B Natur-Resilienztrainings für Unternehmen.
4. **Ticketshop** (`#ticketshop`) – Schritt 1: Ticket/Paket auswählen & verbindlich buchen (erzeugt persönlichen Buchungscode `KW-26-XXXX`); Schritt 2: Terminwahl mit Buchungscode (inkl. 3er-Paket-Kontingent, `localStorage`-Speicherung & `.ics`-Kalender-Export).
5. **Über mich** (`#ueber-mich`) – Persönliche Haltung, Schwerpunkte (u. a. Erlebnis-/tiergestützte Pädagogik, Wildkräuter & Adaptogene) & strukturierte Qualifikationen.
6. **Kontakt** (`#kontakt`) – Direkter Kontakt, Erstgespräch & Anfrageformular mit Themen-Vorauswahl.

## Aktuell sichtbare & für später vorbereitete Angebote
- **Aktuell aktiv:** Systemische & psychologische Einzelberatung (Walk & Talk 60 Min. / 90 Min., aufsuchend oder online) + kostenfreies Kennenlerngespräch (10 Min.).
- **Für später vorbereitet & ausgeblendet:** `Mama-Sprechstunde`, `Business Soul Circle`, `Mama-(T)Räume` sowie `Achtsamkeits- & Natur-Resilienztrainings für Gruppen & Firmen`. Alle Inhalte bleiben fertig im HTML erhalten (markiert mit `data-future-offer="..."` sowie `class="... is-future-hidden" hidden`) und können jederzeit einzeln wieder eingeblendet werden.

## Nächste Schritte für den Live-Betrieb
- `kontakt@klara-weber.de` und `+49 (0) 170 000 0000` durch echte Daten ersetzen (Region ist auf **Trier & Umgebung** eingestellt).
- Für echte Zahlungen & automatische Buchungscodes lässt sich der Ticketshop an Stripe Checkout / Mollie + Cal.com oder ein kleines Backend anbinden.
