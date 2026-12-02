# Schema dati — Segnale

## 1. Entità

Il programma del festival è descritto da due entità distinte:

- **Evento** — un singolo appuntamento del festival (incontro, laboratorio o mostra).
- **Sede** — un luogo in cui si svolgono uno o più eventi.

## 2. Dove vivono i dati

I dati ora stanno in un **database Supabase**, in due tabelle collegate `sedi` ed `eventi`, leggibili dal sito tramite la libreria `supabase-js`. I CSV in questa cartella sono serviti per creare e importare le tabelle; i JSON restano solo come copia di riferimento. A differenza del foglio CSV, dal database `id` e `sede_id` arrivano come **numeri**.

### Sede (tabella `sedi`)

| Campo | Tipo | Esempio | Descrizione |
| --- | --- | --- | --- |
| `id` | `bigint` (chiave primaria) | `1` | Identificativo univoco della sede. |
| `nome` | `text` | `"Officina Nord — Sede centrale"` | Nome della sede nel festival. |
| `indirizzo` | `text` | `"Corso Duca degli Abruzzi 24, Torino"` | Indirizzo della sede. |
| `luogo` | `text` | `"Politecnico, sede centrale"` | Luogo reale di riferimento. |
| `immagine` | `text` (percorso) | `"assets/luoghi/sede-centrale.jpg"` | Fotografia della sede per la galleria. |
| `immagine_alt` | `text` | `"Facciata della sede centrale…"` | Testo alternativo della fotografia. |
| `latitudine` | `double precision` | `45.0619` | Latitudine per la mappa facoltativa. |
| `longitudine` | `double precision` | `7.6607` | Longitudine per la mappa facoltativa. |

### Evento (tabella `eventi`)

| Campo | Tipo | Esempio | Descrizione |
| --- | --- | --- | --- |
| `id` | `bigint` (chiave primaria) | `1` | Identificativo univoco dell'evento. |
| `titolo` | `text` | `"Lettere in movimento"` | Nome dell'appuntamento. |
| `data` | `text` (data ISO `AAAA-MM-GG`) | `"2026-06-12"` | Giorno dell'evento. |
| `orario` | `text` (`HH:MM`) | `"10:00"` | Orario di inizio. |
| `categoria` | `text` | `"Incontro"` | Tipo di appuntamento: Incontro, Laboratorio o Mostra. |
| `descrizione` | `text` | `"Come cambia un messaggio…"` | Breve presentazione dell'evento. |
| `immagine` | `text` (percorso) | `"assets/lettere-in-movimento.svg"` | Immagine della scheda. |
| `immagine_alt` | `text` | `"Lettere geometriche…"` | Testo alternativo dell'immagine. |
| `sede_id` | `bigint` (chiave esterna) | `1` | Riferimento alla sede che ospita l'evento. |

## 3. Chiavi

- **Chiave primaria di Sede:** `id`, univoco e stabile.
- **Chiave primaria di Evento:** `id`, univoco e stabile.
- **Chiave esterna:** `Evento.sede_id` fa riferimento a `Sede.id` (vincolo `eventi_sede_id_fkey`). Il database rifiuta un `sede_id` che non corrisponde a nessuna sede.

## 4. Relazione

Una sede può ospitare zero o più eventi; ogni evento si svolge in una sola sede. Il legame è dato da `Evento.sede_id`, che punta a `Sede.id`.

## 5. Regole di accesso

Row Level Security è attiva su entrambe le tabelle.

- **Regola:** una policy `for select using (true)` permette a chiunque soltanto di leggere; nessuna regola per inserire, modificare o cancellare.
- **Permesso:** `grant select on sedi/eventi to anon` apre la tabella alla lettura per chi visita il sito senza accedere.
- La **publishable key** può stare nel codice; la **secret key** non è mai nel sito né nella repository.

## 6. Quantità

- 3 sedi.
- 6 eventi (due per ciascuna sede).

## 7. Chi aggiorna i dati e come

I dati si modificano direttamente nel pannello di Supabase (Table Editor): dopo la modifica il sito legge i dati aggiornati alla prossima apertura, senza commit e senza ripubblicare. Un progetto sul piano gratuito può andare in pausa dopo una settimana di inattività e va riattivato dal pannello.

## 8. Che cosa mostra la pagina

Il **Programma** legge le due tabelle con `supabase-js`, costruisce una scheda per ogni evento e ne collega la sede. **Info e luoghi** genera dalla tabella `sedi` la galleria fotografica (Swiper avviato dopo l'arrivo dei dati) e le schede con gli eventi di ciascuna sede. Le pagine gestiscono caricamento, elenco vuoto ed errore; un errore delle sedi non blocca il resto della pagina.

## Schema Sede–Evento (Mermaid)

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        bigint id PK
        text nome
        text indirizzo
        text luogo
        text immagine
        text immagine_alt
        double_precision latitudine
        double_precision longitudine
    }
    EVENTO {
        bigint id PK
        text titolo
        text data
        text orario
        text categoria
        text descrizione
        text immagine
        text immagine_alt
        bigint sede_id FK
    }
```
