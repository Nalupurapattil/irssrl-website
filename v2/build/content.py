"""All visible text of the IRS Srl website, in Italian and English.

Each language is a dictionary with the same keys, so the two versions cannot
drift apart: build.py checks that both have exactly the same structure.
Italian is the main language. Services, sectors and strengths are a first
proposal and must be confirmed by IRS Srl management before launch; no
figures, certifications or client names are stated anywhere.

Image names refer to files in assets/img without the width suffix,
e.g. "service-milling" means service-milling-640.webp and -900.webp.
"""

# Projects for the "Lavori realizzati" section. Empty until IRS Srl sends
# real, approved projects: the page then shows a short "coming soon" note.
# Each entry needs every key below; "year" may be None.
# {
#     "image": "project-via-roma",          # file prefix in assets/img
#     "image_widths": (640, 1200),
#     "year": 2025,
#     "it": {"name": ..., "location": ..., "type": ..., "text": ..., "alt": ...},
#     "en": {"name": ..., "location": ..., "type": ..., "text": ..., "alt": ...},
# }
PROJECTS = []

# Section ids are shared by both languages so links stay the same.
SECTION_IDS = {
    "company": "azienda",
    "services": "servizi",
    "sectors": "settori",
    "projects": "lavori",
    "process": "metodo",
    "contact": "contatti",
}

# Value of each choice in the form's "type of service" list. Shared by both
# languages so enquiries arrive with the same wording whichever page sent them.
SERVICE_KEYS = [
    "costruzione",
    "conglomerato",
    "manutenzione",
    "fresatura",
    "sottofondi",
    "rigenerazione",
]

TEXT = {
    "it": {
        "lang": "it",
        "locale": "it_IT",
        "other_lang_label": "English",
        "meta": {
            "home_title": "IRS Srl | Costruzioni stradali e pavimentazioni in asfalto",
            "home_description": (
                "IRS Srl realizza e mantiene strade, piazzali e infrastrutture: "
                "costruzione stradale, conglomerato bituminoso, fresatura, "
                "sottofondi e manutenzione. Richiedi un preventivo."
            ),
            "privacy_title": "Informativa privacy | IRS Srl",
            "privacy_description": "Come IRS Srl tratta i dati personali inviati tramite il sito.",
            "cookie_title": "Cookie policy | IRS Srl",
            "cookie_description": "Quali cookie usa il sito di IRS Srl.",
            "social_alt": "Rullo compattatore su un nuovo manto di asfalto",
        },
        "ui": {
            "skip": "Vai al contenuto",
            "menu_open": "Menu",
            "menu_close": "Chiudi",
            "nav_label": "Navigazione principale",
            "lang_label": "Lingua",
            "home_link": "IRS Srl, pagina iniziale",
            "pending": "Da confermare",
            "back_home": "Torna alla pagina iniziale",
        },
        "nav": [
            ("company", "Azienda"),
            ("services", "Servizi"),
            ("sectors", "Settori di intervento"),
            ("projects", "Lavori realizzati"),
            ("contact", "Contatti"),
        ],
        # Entries of the "Azienda" drop-down in the header: section, title,
        # one-line description, thumbnail (assets/img/thumb-….webp).
        "nav_company": [
            ("company", "Chi siamo", "Chi è IRS e come lavora", "company-roller"),
            ("process", "Come lavoriamo", "Dal sopralluogo alla consegna", "sector-roads"),
            ("projects", "Lavori realizzati", "I cantieri completati", "service-asphalt-paving"),
        ],
        "cta_quote": "Richiedi un preventivo",
        "cta_quote_short": "Preventivo",
        "hero": {
            "title": "Costruiamo e manteniamo strade, piazzali e infrastrutture",
            "text": (
                "Dal sottofondo all'ultimo strato di asfalto, con squadre, mezzi "
                "e controlli dedicati a ogni fase del cantiere."
            ),
            "secondary": "Scopri i nostri servizi",
            "image_alt": "Strada asfaltata deserta con la linea di mezzeria bianca che corre dritta fino all'orizzonte sotto un cielo azzurro",
        },
        "company": {
            "label": "Azienda",
            "title": "Un'impresa di costruzioni stradali, dal progetto alla consegna",
            "paragraphs": [
                (
                    "IRS Srl costruisce e mantiene pavimentazioni stradali per enti "
                    "pubblici, imprese e privati."
                ),
                (
                    "Seguiamo il lavoro in prima persona: sopralluogo, organizzazione "
                    "del cantiere, esecuzione e verifica finale. Un solo referente, "
                    "dall'inizio alla fine."
                ),
            ],
            "points": [
                ("Esecuzione", "Squadre e mezzi organizzati per lavorare in sicurezza, anche con il traffico aperto."),
                ("Qualità", "Spessori, temperature e compattazione verificati durante la stesa, non solo alla fine."),
                ("Coordinamento", "Tempi, permessi e fasi di lavoro concordati prima di aprire il cantiere."),
            ],
            "image_alt": "Rullo compattatore giallo in cantiere",
        },
        "services": {
            "label": "Servizi",
            "title": "Cosa realizziamo",
            "intro": "Lavori stradali completi, dalla preparazione del terreno alla pavimentazione finita.",
            "link": "Richiedi informazioni",
            "items": [
                {
                    "key": "costruzione",
                    "image": "service-road-construction",
                    "widths": (640, 1200),
                    "name": "Costruzione stradale",
                    "text": "Nuove strade e allargamenti: scavi, sottofondo, strati di base e pavimentazione.",
                    "alt": "Strada asfaltata che attraversa la campagna",
                },
                {
                    "key": "conglomerato",
                    "image": "service-asphalt-paving",
                    "widths": (640, 1200),
                    "name": "Pavimentazioni in conglomerato bituminoso",
                    "text": "Stesa e compattazione di strati di collegamento e di usura a regola d'arte.",
                    "alt": "Mezzo che spruzza emulsione bituminosa su una carreggiata",
                },
                {
                    "key": "manutenzione",
                    "image": "service-maintenance",
                    "widths": (640, 900),
                    "name": "Manutenzione stradale",
                    "text": "Ripristino di buche, fessure e cedimenti e rifacimento del manto d'usura.",
                    "alt": "Primo piano di un manto d'asfalto liscio",
                },
                {
                    "key": "fresatura",
                    "image": "service-milling",
                    "widths": (640, 900),
                    "name": "Fresatura",
                    "text": "Rimozione controllata degli strati danneggiati, alla profondità richiesta dal progetto.",
                    "alt": "Primo piano di conglomerato bituminoso",
                },
                {
                    "key": "sottofondi",
                    "image": "service-subgrade",
                    "widths": (640, 900),
                    "name": "Stabilizzazione e consolidamento dei sottofondi",
                    "text": "Preparazione e compattazione del terreno, perché la strada regga i carichi senza cedere.",
                    "alt": "Primo piano di misto granulare per sottofondi",
                },
                {
                    "key": "rigenerazione",
                    "image": "service-recycling",
                    "widths": (640, 900),
                    "name": "Rigenerazione delle pavimentazioni",
                    "text": "Recupero del materiale fresato nella nuova pavimentazione, dove il progetto lo consente.",
                    "alt": "Primo piano di pietrisco frantumato",
                },
            ],
        },
        "sectors": {
            "label": "Settori di intervento",
            "title": "Dove lavoriamo",
            "intro": "Ogni superficie ha carichi, tempi e vincoli diversi. Li valutiamo prima di proporre una soluzione.",
            "items": [
                {
                    "image": "sector-roads",
                    "name": "Strade e viabilità",
                    "text": "Strade urbane ed extraurbane, incroci e attraversamenti.",
                    "alt": "Strisce pedonali bianche su asfalto scuro",
                },
                {
                    "image": "sector-highways",
                    "name": "Autostrade",
                    "text": "Lavori per tratti, con cantieri organizzati per ridurre i disagi al traffico.",
                    "alt": "Autostrada vista dall'alto tra i boschi",
                },
                {
                    "image": "sector-industrial",
                    "name": "Aree industriali, commerciali e parcheggi",
                    "text": "Piazzali e parcheggi che reggono mezzi pesanti e traffico continuo.",
                    "alt": "Superficie di asfalto scuro",
                },
                {
                    "image": "sector-cycle-lanes",
                    "name": "Piste ciclabili",
                    "text": "Percorsi ciclabili e pedonali con superfici regolari e drenanti.",
                    "alt": "Pista ciclabile rossa in una via cittadina",
                },
                {
                    "image": "sector-public-areas",
                    "name": "Infrastrutture e aree pubbliche",
                    "text": "Piazze, aree pubbliche e grandi superfici pavimentate.",
                    "alt": "Pista asfaltata vista dall'alto con segnaletica orizzontale",
                },
            ],
        },
        "projects": {
            "label": "Lavori realizzati",
            "title": "I nostri cantieri",
            "empty_title": "Le schede dei lavori sono in preparazione",
            "empty_text": (
                "Pubblicheremo qui i cantieri completati, con foto, luogo, tipo di "
                "intervento e anno. Per referenze su lavori simili al vostro, "
                "contattateci."
            ),
            "empty_link": "Chiedi referenze",
            "year_label": "Anno",
        },
        "process": {
            "label": "Metodo",
            "title": "Come lavoriamo",
            "steps": [
                ("Analisi e sopralluogo", "Verifichiamo sul posto lo stato della superficie, i carichi previsti e i vincoli."),
                ("Pianificazione", "Definiamo lavorazioni, materiali, tempi e fasi del cantiere."),
                ("Preparazione del cantiere", "Segnaletica, permessi e mezzi pronti prima di iniziare."),
                ("Esecuzione dei lavori", "Squadre dedicate seguono ogni strato, dal sottofondo all'usura."),
                ("Controllo qualità e consegna", "Verifichiamo il lavoro finito e lo consegniamo pulito e documentato."),
            ],
        },
        "why": {
            "label": "Perché IRS",
            "title": "Un partner affidabile per il vostro cantiere",
            "items": [
                ("Competenza tecnica", "Conosciamo materiali e lavorazioni e scegliamo la soluzione adatta a ogni superficie."),
                ("Mezzi e attrezzature", "Vibrofinitrici, rulli e frese adatti al tipo e alla dimensione del lavoro."),
                ("Controllo in ogni fase", "Verifiche durante la stesa, non solo alla consegna."),
                ("Affidabilità", "Tempi concordati, cantiere ordinato e un referente sempre raggiungibile."),
            ],
        },
        "contact": {
            "label": "Contatti",
            "title": "Parliamo del vostro progetto",
            "intro": "Descriveteci il lavoro: vi rispondiamo con le informazioni per un sopralluogo o un preventivo.",
            "phone": "Telefono",
            "email": "Email",
            "office": "Sede",
            "vat": "Partita IVA",
            "map_title": "Mappa della sede di IRS Srl",
            "map_button": "Mostra la mappa",
            "map_note": "La mappa viene caricata da Google Maps solo se la aprite.",
            "map_pending": "La mappa sarà disponibile quando l'indirizzo della sede sarà confermato.",
            "form_title": "Richiesta di preventivo",
            "fields": {
                "name": "Nome e cognome",
                "company": "Azienda",
                "email": "Email",
                "phone": "Telefono",
                "service": "Tipo di servizio",
                "service_placeholder": "Scegliete un servizio",
                "service_other": "Altro / non so",
                "location": "Luogo del lavoro",
                "location_hint": "Comune o indirizzo",
                "message": "Messaggio",
                "message_hint": "Superficie, dimensioni indicative, tempi",
                "optional": "facoltativo",
                "consent": "Ho letto l'{link} e acconsento al trattamento dei miei dati per ricevere una risposta.",
                "consent_link": "informativa privacy",
            },
            "submit": "Richiedi un preventivo",
            "sending": "Invio in corso…",
            "errors": {
                "required": "Compilate questo campo.",
                "email": "Inserite un indirizzo email valido.",
                "consent": "Serve il consenso per potervi rispondere.",
                "summary": "Controllate i campi segnalati.",
                "send": "Invio non riuscito. Riprovate o scriveteci direttamente.",
            },
            "success": "Grazie, la richiesta è stata inviata. Vi risponderemo al più presto.",
            "mail_fallback": "Si apre la vostra app di posta con la richiesta già compilata: inviatela da lì.",
            "inactive": "Il modulo sarà attivo al lancio del sito. Nel frattempo potete contattarci con i recapiti indicati.",
            "mail_subject": "Richiesta di preventivo dal sito",
        },
        "footer": {
            "description": "Costruzione e manutenzione di strade, piazzali e infrastrutture.",
            "nav_title": "Sito",
            "contact_title": "Contatti",
            "legal_title": "Informazioni",
            "privacy": "Privacy policy",
            "cookie": "Cookie policy",
            "copyright": "Tutti i diritti riservati.",
            "photo_credit": "Foto: Unsplash",
        },
        "privacy": {
            "title": "Informativa privacy",
            "updated": "Bozza da verificare prima della pubblicazione.",
            "sections": [
                ("Titolare del trattamento", "Il titolare è {company}, {address}, Partita IVA {vat}. Per qualsiasi richiesta scrivete a {email}."),
                ("Quali dati raccogliamo", "Solo i dati che inserite nel modulo di contatto: nome, azienda, email, telefono, luogo del lavoro e messaggio. Il sito non usa strumenti di profilazione o di statistica."),
                ("Perché li usiamo", "Per rispondere alla vostra richiesta e preparare un eventuale preventivo. La base giuridica è il vostro consenso e l'esecuzione di misure precontrattuali richieste da voi (art. 6.1 a e b del Regolamento UE 2016/679)."),
                ("Per quanto tempo", "Conserviamo i dati per il tempo necessario a gestire la richiesta e, se diventa un incarico, per i tempi previsti dalla legge."),
                ("Chi li riceve", "Il personale di {company} incaricato e il fornitore che inoltra i messaggi del modulo alla nostra casella email. Non cediamo i dati a terzi per fini commerciali."),
                ("I vostri diritti", "Potete chiedere accesso, rettifica, cancellazione, limitazione o portabilità dei dati e revocare il consenso scrivendo a {email}. Potete anche presentare reclamo al Garante per la protezione dei dati personali."),
            ],
        },
        "cookie": {
            "title": "Cookie policy",
            "updated": "Bozza da verificare prima della pubblicazione.",
            "sections": [
                ("Cookie usati da questo sito", "Il sito non usa cookie di profilazione né strumenti di statistica. Non serve quindi alcun banner di consenso."),
                ("Mappa", "La mappa della sede è fornita da Google Maps e viene caricata solo se premete \"Mostra la mappa\". Da quel momento Google può impostare i propri cookie, secondo la sua informativa."),
                ("Come gestire i cookie", "Potete cancellare o bloccare i cookie dalle impostazioni del vostro browser."),
            ],
        },
    },
    "en": {
        "lang": "en",
        "locale": "en_GB",
        "other_lang_label": "Italiano",
        "meta": {
            "home_title": "IRS Srl | Road construction and asphalt paving",
            "home_description": (
                "IRS Srl builds and maintains roads, yards and infrastructure: road "
                "construction, asphalt paving, milling, subgrade work and maintenance. "
                "Request a quote."
            ),
            "privacy_title": "Privacy notice | IRS Srl",
            "privacy_description": "How IRS Srl handles personal data sent through the website.",
            "cookie_title": "Cookie policy | IRS Srl",
            "cookie_description": "Which cookies the IRS Srl website uses.",
            "social_alt": "Road roller on a new asphalt surface",
        },
        "ui": {
            "skip": "Skip to content",
            "menu_open": "Menu",
            "menu_close": "Close",
            "nav_label": "Main navigation",
            "lang_label": "Language",
            "home_link": "IRS Srl, home page",
            "pending": "To be confirmed",
            "back_home": "Back to the home page",
        },
        "nav": [
            ("company", "Company"),
            ("services", "Services"),
            ("sectors", "Sectors"),
            ("projects", "Projects"),
            ("contact", "Contact"),
        ],
        "nav_company": [
            ("company", "About us", "Who IRS is and how it works", "company-roller"),
            ("process", "How we work", "From site visit to handover", "sector-roads"),
            ("projects", "Our work", "Completed projects", "service-asphalt-paving"),
        ],
        "cta_quote": "Request a quote",
        "cta_quote_short": "Quote",
        "hero": {
            "title": "We build and maintain roads, yards and infrastructure",
            "text": (
                "From the subgrade to the final layer of asphalt, with crews, machines "
                "and checks for every stage of the work."
            ),
            "secondary": "See our services",
            "image_alt": "An empty asphalt road with a white centre line running straight to the horizon under a blue sky",
        },
        "company": {
            "label": "Company",
            "title": "A road construction company, from planning to handover",
            "paragraphs": [
                "IRS Srl builds and maintains road surfaces for public bodies, businesses and private clients.",
                (
                    "We run every job ourselves: site survey, site set-up, the works and "
                    "the final check. One contact person from start to finish."
                ),
            ],
            "points": [
                ("Execution", "Crews and machines organised to work safely, even with traffic flowing."),
                ("Quality", "Thickness, temperature and compaction checked while paving, not only at the end."),
                ("Coordination", "Schedules, permits and work stages agreed before the site opens."),
            ],
            "image_alt": "Yellow road roller on a work site",
        },
        "services": {
            "label": "Services",
            "title": "What we do",
            "intro": "Complete road works, from preparing the ground to the finished surface.",
            "link": "Ask about this",
            "items": [
                {"name": "Road construction", "text": "New roads and widening: excavation, subgrade, base layers and surfacing.", "alt": "Asphalt road crossing open country"},
                {"name": "Asphalt paving", "text": "Laying and compacting binder and wearing courses to a high standard.", "alt": "Truck spraying bitumen emulsion on a carriageway"},
                {"name": "Road maintenance", "text": "Repairing potholes, cracks and subsidence, and resurfacing.", "alt": "Close-up of a smooth asphalt surface"},
                {"name": "Milling", "text": "Controlled removal of damaged layers, to the depth the design requires.", "alt": "Close-up of asphalt mix"},
                {"name": "Subgrade stabilisation and strengthening", "text": "Preparing and compacting the ground, so the road carries its loads without sinking.", "alt": "Close-up of granular sub-base material"},
                {"name": "Pavement recycling", "text": "Reusing milled material in the new surface, where the design allows it.", "alt": "Close-up of crushed stone"},
            ],
        },
        "sectors": {
            "label": "Sectors",
            "title": "Where we work",
            "intro": "Every surface has different loads, schedules and limits. We assess them before proposing a solution.",
            "items": [
                {"name": "Roads and streets", "text": "Urban and rural roads, junctions and crossings.", "alt": "White zebra crossing on dark asphalt"},
                {"name": "Motorways", "text": "Work in sections, with sites organised to keep traffic disruption low.", "alt": "Motorway seen from above between woods"},
                {"name": "Industrial, retail and parking areas", "text": "Yards and car parks that carry heavy vehicles and constant traffic.", "alt": "Dark asphalt surface"},
                {"name": "Cycle lanes", "text": "Cycle and footpaths with even, well-drained surfaces.", "alt": "Red cycle lane in a city street"},
                {"name": "Infrastructure and public areas", "text": "Squares, public spaces and large paved surfaces.", "alt": "Asphalt runway seen from above with road markings"},
            ],
        },
        "projects": {
            "label": "Projects",
            "title": "Our work",
            "empty_title": "Project case studies are being prepared",
            "empty_text": (
                "Completed projects will appear here, with photos, location, type of "
                "work and year. For references on work similar to yours, contact us."
            ),
            "empty_link": "Ask for references",
            "year_label": "Year",
        },
        "process": {
            "label": "Approach",
            "title": "How we work",
            "steps": [
                ("Survey and site visit", "We check the surface, expected loads and constraints on site."),
                ("Planning", "We set out the works, materials, schedule and site stages."),
                ("Site preparation", "Signs, permits and machines ready before work starts."),
                ("Construction", "Dedicated crews handle every layer, from subgrade to surface."),
                ("Quality check and handover", "We check the finished work and hand it over clean and documented."),
            ],
        },
        "why": {
            "label": "Why IRS",
            "title": "A reliable partner for your project",
            "items": [
                ("Technical knowledge", "We know the materials and methods, and choose the right one for each surface."),
                ("Machines and equipment", "Pavers, rollers and milling machines suited to the type and size of the job."),
                ("Checks at every stage", "Inspections during paving, not only at handover."),
                ("Reliability", "Agreed schedules, a tidy site and a contact person you can always reach."),
            ],
        },
        "contact": {
            "label": "Contact",
            "title": "Tell us about your project",
            "intro": "Describe the work and we will reply with what is needed for a site visit or a quote.",
            "phone": "Phone",
            "email": "Email",
            "office": "Office",
            "vat": "VAT number",
            "map_title": "Map of the IRS Srl office",
            "map_button": "Show the map",
            "map_note": "The map loads from Google Maps only if you open it.",
            "map_pending": "The map will be available once the office address is confirmed.",
            "form_title": "Quote request",
            "fields": {
                "name": "Full name",
                "company": "Company",
                "email": "Email",
                "phone": "Phone",
                "service": "Type of service",
                "service_placeholder": "Choose a service",
                "service_other": "Other / not sure",
                "location": "Project location",
                "location_hint": "Town or address",
                "message": "Message",
                "message_hint": "Surface, rough size, timing",
                "optional": "optional",
                "consent": "I have read the {link} and agree to my data being used to reply to me.",
                "consent_link": "privacy notice",
            },
            "submit": "Request a quote",
            "sending": "Sending…",
            "errors": {
                "required": "Please fill in this field.",
                "email": "Please enter a valid email address.",
                "consent": "We need your consent to reply to you.",
                "summary": "Please check the highlighted fields.",
                "send": "Sending failed. Please try again or email us directly.",
            },
            "success": "Thank you, your request has been sent. We will reply soon.",
            "mail_fallback": "Your email app opens with the request filled in: send it from there.",
            "inactive": "The form will be active when the site launches. Until then, please use the contact details shown.",
            "mail_subject": "Quote request from the website",
        },
        "footer": {
            "description": "Construction and maintenance of roads, yards and infrastructure.",
            "nav_title": "Site",
            "contact_title": "Contact",
            "legal_title": "Information",
            "privacy": "Privacy notice",
            "cookie": "Cookie policy",
            "copyright": "All rights reserved.",
            "photo_credit": "Photos: Unsplash",
        },
        "privacy": {
            "title": "Privacy notice",
            "updated": "Draft to be checked before publication.",
            "sections": [
                ("Data controller", "The controller is {company}, {address}, VAT number {vat}. For any request, write to {email}."),
                ("What we collect", "Only what you enter in the contact form: name, company, email, phone, project location and message. The site uses no profiling or analytics tools."),
                ("Why we use it", "To reply to your request and prepare a quote if needed. The legal basis is your consent and steps you asked for before a contract (Art. 6(1)(a) and (b) of EU Regulation 2016/679)."),
                ("How long we keep it", "For as long as needed to handle your request and, if it becomes a contract, for the periods required by law."),
                ("Who receives it", "Authorised {company} staff and the provider that forwards form messages to our inbox. We do not pass your data to others for marketing."),
                ("Your rights", "You can ask for access, correction, deletion, restriction or portability of your data, and withdraw consent, by writing to {email}. You can also complain to the Italian data protection authority (Garante per la protezione dei dati personali)."),
            ],
        },
        "cookie": {
            "title": "Cookie policy",
            "updated": "Draft to be checked before publication.",
            "sections": [
                ("Cookies on this site", "The site uses no profiling cookies and no analytics tools, so no consent banner is needed."),
                ("Map", "The office map comes from Google Maps and loads only if you press \"Show the map\". From then on Google may set its own cookies, under its own policy."),
                ("Managing cookies", "You can delete or block cookies in your browser settings."),
            ],
        },
    },
}


def _copy_shared_fields():
    """Copies language-neutral fields (keys, images, widths) from Italian to English.

    Keeping them in one place means a photo or form value is changed once,
    and the English lists stay in the same order as the Italian ones.
    """
    for section, fields in (("services", ("key", "image", "widths")), ("sectors", ("image",))):
        italian_items = TEXT["it"][section]["items"]
        english_items = TEXT["en"][section]["items"]
        assert len(italian_items) == len(english_items), f"{section}: languages differ in length"
        for italian, english in zip(italian_items, english_items):
            for field in fields:
                english[field] = italian[field]


_copy_shared_fields()
