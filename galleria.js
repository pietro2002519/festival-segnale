// Info e luoghi generata dai dati di Supabase:
// la galleria Swiper e le schede delle sedi sono costruite dalle tabelle sedi ed eventi.
// Swiper parte solo dopo che le fotografie sono state inserite nel DOM.

const SUPABASE_URL = "https://hbcnrblqjrtbatpvdjdp.supabase.co";
const SUPABASE_KEY = "sb_publishable_7IyNhoPerDW96vA6k427lw_QGV1GEBd";

const database = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const GIORNI = {
  "2026-06-12": "Venerdì 12 giugno",
  "2026-06-13": "Sabato 13 giugno",
};

const galleryWrapper = document.getElementById("gallery-wrapper");
const sediLista = document.getElementById("sedi-lista");

function formattaData(data) {
  return GIORNI[data] || data;
}

function linkIndicazioni(indirizzo) {
  return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(indirizzo);
}

function mostraStato(contenitore, testo, classe) {
  contenitore.replaceChildren();
  const messaggio = document.createElement("p");
  messaggio.className = "stato-messaggio " + classe;
  messaggio.textContent = testo;
  contenitore.append(messaggio);
}

// Una fotografia per sede: immagine con alt e didascalia con luogo e indirizzo.
function costruisciSlide(sede) {
  const slide = document.createElement("div");
  slide.className = "swiper-slide";

  const figure = document.createElement("figure");
  figure.className = "venue-slide";

  const img = document.createElement("img");
  img.src = sede.immagine;
  img.alt = sede.immagine_alt || "";
  img.width = 1200;
  img.height = 675;
  img.loading = "lazy";

  const caption = document.createElement("figcaption");
  const titolo = document.createElement("h3");
  titolo.textContent = sede.luogo;
  const dettagli = document.createElement("p");
  dettagli.textContent = sede.indirizzo + " · " + sede.nome;
  caption.append(titolo, dettagli);

  figure.append(img, caption);
  slide.append(figure);
  return slide;
}

// Scheda di una sede: luogo, nome, indirizzo, indicazioni ed eventi ospitati.
function costruisciSede(sede, eventi) {
  const scheda = document.createElement("article");
  scheda.className = "venue-card";

  const luogo = document.createElement("p");
  luogo.className = "event-meta";
  luogo.textContent = sede.luogo;

  const nome = document.createElement("h3");
  nome.textContent = sede.nome;

  const indirizzo = document.createElement("p");
  indirizzo.textContent = sede.indirizzo;

  const indicazioni = document.createElement("p");
  const link = document.createElement("a");
  link.href = linkIndicazioni(sede.indirizzo);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Indicazioni per questa sede";
  indicazioni.append(link);

  const eventiTitolo = document.createElement("p");
  eventiTitolo.className = "venue-eventi-titolo";
  eventiTitolo.textContent = "Eventi in questa sede:";

  const elenco = document.createElement("ul");
  elenco.className = "venue-eventi";
  if (eventi.length === 0) {
    const nessuno = document.createElement("li");
    nessuno.textContent = "Nessun evento in questa sede.";
    elenco.append(nessuno);
  } else {
    eventi.forEach((evento) => {
      const voce = document.createElement("li");
      voce.textContent = `${evento.titolo} — ${formattaData(evento.data)}, ore ${evento.orario} (${evento.categoria})`;
      elenco.append(voce);
    });
  }

  scheda.append(luogo, nome, indirizzo, indicazioni, eventiTitolo, elenco);
  return scheda;
}

function avviaSwiper() {
  new Swiper(".venue-swiper", {
    slidesPerView: 1,
    spaceBetween: 24,
    rewind: true,
    autoplay: false,
    navigation: {
      prevEl: ".gallery-prev",
      nextEl: ".gallery-next",
    },
    pagination: {
      el: ".gallery-count",
      type: "fraction",
    },
    a11y: {
      prevSlideMessage: "Fotografia precedente",
      nextSlideMessage: "Fotografia successiva",
    },
  });
}

async function generaInfo() {
  let sediRisposta;
  let eventiRisposta;

  try {
    [sediRisposta, eventiRisposta] = await Promise.all([
      database.from("sedi").select("*").order("id"),
      database.from("eventi").select("*").order("id"),
    ]);
  } catch (errore) {
    mostraStato(galleryWrapper, "Le sedi non sono disponibili: riprova più tardi.", "stato-errore");
    mostraStato(sediLista, "Le sedi non sono disponibili: riprova più tardi.", "stato-errore");
    return;
  }

  if (sediRisposta.error || eventiRisposta.error) {
    mostraStato(galleryWrapper, "Le sedi non sono disponibili: riprova più tardi.", "stato-errore");
    mostraStato(sediLista, "Le sedi non sono disponibili: riprova più tardi.", "stato-errore");
    return;
  }

  const sedi = sediRisposta.data;
  const eventi = eventiRisposta.data;

  if (!Array.isArray(sedi) || sedi.length === 0) {
    mostraStato(galleryWrapper, "Nessuna sede disponibile.", "stato-vuoto");
    mostraStato(sediLista, "Nessuna sede disponibile.", "stato-vuoto");
    return;
  }

  galleryWrapper.replaceChildren();
  sediLista.replaceChildren();

  sedi.forEach((sede) => {
    const eventiSede = eventi.filter((evento) => evento.sede_id === sede.id);
    galleryWrapper.append(costruisciSlide(sede));
    sediLista.append(costruisciSede(sede, eventiSede));
  });

  // Solo ora, con le fotografie nel DOM, si avvia Swiper.
  avviaSwiper();
}

generaInfo();
