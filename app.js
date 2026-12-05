/* ==========================================================================
   Klara Weber — Navigation, Ticketshop ("Erst buchen, dann Termin wählen"),
   Termin-Scheduler mit Buchungscode & .ics Kalender-Export
   ========================================================================== */

(function () {
  const pages = Array.from(document.querySelectorAll(".page-view"));
  const navButtons = Array.from(document.querySelectorAll("[data-page-target]"));
  const mobileNav = document.getElementById("mobileNav");
  const menuToggle = document.getElementById("menuToggle");

  const TICKET_CATALOG = {
    "walk-60": {
      id: "walk-60",
      cat: "einzel",
      title: "Walk & Talk Einzelberatung (60 Min.)",
      subtitle: "Systemische & psychologische Begleitung in Trier & Umgebung",
      price: 95,
      sessions: 1,
      durationMin: 60,
      isGroup: false,
      modes: [
        "Walk & Talk (Trierer Stadtwald / Moselufer)",
        "Aufsuchend (Trier & Umgebung)",
        "Online (Video)",
      ],
    },
    "walk-90": {
      id: "walk-90",
      cat: "einzel",
      title: "Walk & Talk Vertiefung (90 Min.)",
      subtitle: "Ausführliche Begleitung in der Natur für tiefere Klärung",
      price: 135,
      sessions: 1,
      durationMin: 90,
      isGroup: false,
      modes: [
        "Walk & Talk (Trierer Stadtwald / Moselufer)",
        "Aufsuchend (Trier & Umgebung)",
        "Online (Video)",
      ],
    },
    "mama-60": {
      id: "mama-60",
      cat: "mama",
      title: "Mama-Sprechstunde (60 Min.)",
      subtitle: "Geschützter Raum für Mental Load & Alltag – auch online",
      price: 85,
      sessions: 1,
      durationMin: 60,
      isGroup: false,
      modes: [
        "Online (Video – flexibel von zu Hause)",
        "Telefonat",
        "Spaziergang in Trier (auch mit Kinderwagen)",
      ],
    },
    "mama-3er": {
      id: "mama-3er",
      cat: "mama",
      title: "Mama-Begleitpaket (3 × 60 Min.)",
      subtitle: "Drei frei wählbare Termine innerhalb von 6 Monaten",
      price: 235,
      sessions: 3,
      durationMin: 60,
      isGroup: false,
      modes: [
        "Online (Video)",
        "Telefonat",
        "Spaziergang in Trier (auch mit Kinderwagen)",
      ],
    },
    "mama-traeume": {
      id: "mama-traeume",
      cat: "gruppen",
      title: "Mama-(T)Räume · Workshop-Ticket",
      subtitle: "Ziel- & Visionsarbeit für Mütter inkl. Material & Kräutertee",
      price: 120,
      sessions: 1,
      durationMin: 240,
      isGroup: true,
      modes: ["Präsenz-Workshop in Trier (Kleingruppe)"],
      groupDates: [
        { label: "Sa, 16.01.", full: "Samstag, 16. Januar", time: "10:00 – 14:00 Uhr" },
        { label: "Sa, 06.02.", full: "Samstag, 06. Februar", time: "10:00 – 14:00 Uhr" },
        { label: "Sa, 27.02.", full: "Samstag, 27. Februar", time: "10:00 – 14:00 Uhr" },
      ],
    },
    "soul-circle": {
      id: "soul-circle",
      cat: "gruppen",
      title: "Business Soul Circle · Platz-Ticket",
      subtitle: "4 Treffen für Gründerinnen (Online + Natur-Auftakt in Trier)",
      price: 290,
      sessions: 1,
      durationMin: 120,
      isGroup: true,
      modes: ["Circle-Runde (Hybrid: Trier & Online)"],
      groupDates: [
        { label: "Start 21.01.", full: "Runde Januar (ab Do, 21.01.)", time: "18:30 – 20:30 Uhr" },
        { label: "Start 18.02.", full: "Runde Februar (ab Do, 18.02.)", time: "18:30 – 20:30 Uhr" },
      ],
    },
    kennenlernen: {
      id: "kennenlernen",
      cat: "einzel",
      title: "Kennenlerngespräch (20 Min.)",
      subtitle: "Kostenloses, unverbindliches Vorgespräch",
      price: 0,
      sessions: 1,
      durationMin: 20,
      isGroup: false,
      modes: ["Videocall", "Telefonat (Ich rufe dich an)"],
    },
  };

  const INDIVIDUAL_DATES = [
    { label: "Di, 12.01.", full: "Dienstag, 12. Januar", iso: "20270112" },
    { label: "Mi, 13.01.", full: "Mittwoch, 13. Januar", iso: "20270113" },
    { label: "Do, 14.01.", full: "Donnerstag, 14. Januar", iso: "20270114" },
    { label: "Fr, 15.01.", full: "Freitag, 15. Januar", iso: "20270115" },
    { label: "Di, 19.01.", full: "Dienstag, 19. Januar", iso: "20270119" },
    { label: "Mi, 20.01.", full: "Mittwoch, 20. Januar", iso: "20270120" },
    { label: "Do, 21.01.", full: "Donnerstag, 21. Januar", iso: "20270121" },
    { label: "Fr, 22.01.", full: "Freitag, 22. Januar", iso: "20270122" },
  ];

  const INDIVIDUAL_TIMES = [
    "09:30 Uhr",
    "11:00 Uhr",
    "14:30 Uhr",
    "16:30 Uhr",
    "18:00 Uhr",
    "19:30 Uhr",
  ];

  const STORAGE_KEY = "kw_booked_tickets_v1";
  let cart = [];
  let bookedTickets = loadBookedTickets();
  let activeTicketCode = null;
  let selectedDateObj = INDIVIDUAL_DATES[0];
  let selectedTimeStr = INDIVIDUAL_TIMES[0];

  function loadBookedTickets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBookedTickets() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookedTickets));
    } catch (_) {
      // Ignore storage quota / sandbox restrictions
    }
  }

  function formatEuro(amount) {
    return `${amount.toFixed(0)} €`;
  }

  function generateCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `KW-26-${num}`;
  }

  /* ------------------------------------------------------------------------
     Page Navigation
     ------------------------------------------------------------------------ */
  function setActivePage(pageId, scrollTargetId) {
    const validPage = pages.some((p) => p.id === `page-${pageId}`) ? pageId : "start";

    pages.forEach((section) => {
      section.classList.toggle("is-active", section.id === `page-${validPage}`);
    });

    navButtons.forEach((btn) => {
      if (btn.classList.contains("nav-link")) {
        btn.classList.toggle("is-active", btn.dataset.pageTarget === validPage);
      }
    });

    if (mobileNav && mobileNav.classList.contains("is-open")) {
      mobileNav.classList.remove("is-open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }

    if (window.location.hash !== `#${validPage}`) {
      history.replaceState(null, "", `#${validPage}`);
    }

    if (scrollTargetId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  /* ------------------------------------------------------------------------
     Ticketshop Step Switching ("1. Buchen" vs. "2. Termin wählen")
     ------------------------------------------------------------------------ */
  function setShopStep(stepName) {
    document.querySelectorAll(".shop-step-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.shopStep === stepName);
    });
    document.querySelectorAll(".shop-pane").forEach((pane) => {
      pane.classList.toggle("is-active", pane.id === `shop-pane-${stepName}`);
    });
    if (stepName === "termin") {
      renderSavedTickets();
      renderScheduler();
    }
  }

  /* ------------------------------------------------------------------------
     Step 1: Cart / Bestellzettel
     ------------------------------------------------------------------------ */
  function addToCart(ticketId) {
    const item = TICKET_CATALOG[ticketId];
    if (!item) return;
    const existing = cart.find((c) => c.id === ticketId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: ticketId, qty: 1 });
    }
    renderCart();
  }

  function updateQty(ticketId, delta) {
    const idx = cart.findIndex((c) => c.id === ticketId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    renderCart();
  }

  function renderCart() {
    const listEl = document.getElementById("cartItems");
    const totalEl = document.getElementById("cartTotal");
    const countEl = document.getElementById("cartCount");
    const checkoutFields = document.getElementById("checkoutFields");
    if (!listEl) return;

    const totalCount = cart.reduce((sum, c) => sum + c.qty, 0);
    if (countEl) countEl.textContent = `${totalCount} ${totalCount === 1 ? "Position" : "Positionen"}`;

    if (cart.length === 0) {
      listEl.innerHTML =
        '<div class="cart-empty">Wähle links ein Ticket oder Paket aus, um es auf deinen Bestellzettel zu legen.</div>';
      if (totalEl) totalEl.textContent = "0 €";
      if (checkoutFields) checkoutFields.style.display = "none";
      return;
    }

    let total = 0;
    listEl.innerHTML = cart
      .map((entry) => {
        const info = TICKET_CATALOG[entry.id];
        const lineSum = info.price * entry.qty;
        total += lineSum;
        return `
          <div class="cart-item">
            <div>
              <span class="cart-item-title">${info.title}</span>
              <span class="cart-item-sub">${info.sessions > 1 ? `${info.sessions} Termine inklusive` : "1 Termin flexibel wählbar"}</span>
              <div class="qty-controls">
                <button type="button" class="qty-btn" data-qty-id="${entry.id}" data-qty-delta="-1" aria-label="Weniger">−</button>
                <span>${entry.qty}</span>
                <button type="button" class="qty-btn" data-qty-id="${entry.id}" data-qty-delta="1" aria-label="Mehr">+</button>
              </div>
            </div>
            <div style="text-align:right; font-family: var(--serif); font-size: 1.05rem; color: var(--moss-ink);">
              ${formatEuro(lineSum)}
            </div>
          </div>
        `;
      })
      .join("");

    if (totalEl) totalEl.textContent = formatEuro(total);
    if (checkoutFields) checkoutFields.style.display = "grid";
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    if (cart.length === 0) return;

    const buyerName = document.getElementById("shopName").value.trim();
    const buyerEmail = document.getElementById("shopEmail").value.trim();
    const payment = document.getElementById("shopPayment").value;

    const newlyCreated = [];
    cart.forEach((entry) => {
      const info = TICKET_CATALOG[entry.id];
      for (let i = 0; i < entry.qty; i++) {
        const record = {
          code: generateCode(),
          ticketId: info.id,
          title: info.title,
          price: info.price,
          sessionsTotal: info.sessions,
          appointments: [],
          buyerName,
          buyerEmail,
          payment,
          bookedAt: new Date().toLocaleDateString("de-DE"),
        };
        bookedTickets.unshift(record);
        newlyCreated.push(record);
      }
    });

    saveBookedTickets();
    cart = [];
    renderCart();
    updateStep2Badge();

    const confirmWrap = document.getElementById("orderConfirmation");
    if (confirmWrap) {
      confirmWrap.innerHTML = `
        <span class="kicker">Buchung erfolgreich</span>
        <h3 style="margin-bottom: 6px;">Vielen Dank, ${buyerName} — dein Ticket ist bereit!</h3>
        <p style="font-size: 0.92rem; margin-bottom: 14px;">
          Du kannst jetzt sofort deinen Wunschtermin wählen oder den Buchungscode später jederzeit wieder einlösen.
        </p>
        ${newlyCreated
          .map(
            (t) => `
          <div class="paper-ticket">
            <div class="paper-ticket-top">
              <div>
                <div style="font-family: var(--serif); font-size: 1.15rem; color: var(--moss-ink);">${t.title}</div>
                <div style="font-size: 0.82rem; color: var(--ink-muted);">Gebucht am ${t.bookedAt} · ${t.payment}</div>
              </div>
              <span class="ticket-code-tag">${t.code}</span>
            </div>
            <div class="paper-ticket-body">
              <div>Status: <span class="ticket-status">Gebucht · ${t.sessionsTotal} ${t.sessionsTotal === 1 ? "Termin offen" : "Termine offen"}</span></div>
              <div style="margin-top: 8px;">
                <button type="button" class="btn btn--clay btn--sm" data-schedule-code="${t.code}">
                  Jetzt Wunschtermin für ${t.code} wählen &rarr;
                </button>
              </div>
            </div>
          </div>
        `
          )
          .join("")}
      `;
      confirmWrap.style.display = "block";
      confirmWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    e.target.reset();
  }

  function updateStep2Badge() {
    const sub = document.getElementById("step2SubText");
    if (!sub) return;
    const openCount = bookedTickets.reduce(
      (sum, t) => sum + Math.max(0, t.sessionsTotal - t.appointments.length),
      0
    );
    if (openCount > 0) {
      sub.textContent = `${openCount} offene${openCount === 1 ? "r Termin" : " Termine"} bereit zur Auswahl`;
    } else {
      sub.textContent = "Nach der Buchung mit deinem Buchungscode";
    }
  }

  /* ------------------------------------------------------------------------
     Step 2: Termin wählen (only with booked ticket code)
     ------------------------------------------------------------------------ */
  function renderSavedTickets() {
    const container = document.getElementById("savedTicketsList");
    if (!container) return;

    if (bookedTickets.length === 0) {
      container.innerHTML = `
        <p style="font-size: 0.9rem; color: var(--ink-muted); margin-top: 8px;">
          Du hast in dieser Sitzung noch kein Ticket gebucht. Wähle zuerst im Schritt 1 dein gewünschtes Angebot.
        </p>
        <button type="button" class="btn btn--line btn--sm" data-goto-step="buchen">
          &larr; Zurück zum Ticketshop
        </button>
      `;
      return;
    }

    container.innerHTML = bookedTickets
      .map((t) => {
        const remaining = t.sessionsTotal - t.appointments.length;
        const isDone = remaining <= 0;
        const isActive = t.code === activeTicketCode;
        return `
          <button type="button" class="saved-ticket-btn ${isActive ? "is-active" : ""}" data-select-ticket="${t.code}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="ticket-code-tag" style="font-size:0.82rem; padding:2px 7px;">${t.code}</span>
              <span class="ticket-status ${isDone ? "ticket-status--done" : ""}" style="font-size:0.7rem;">
                ${isDone ? "Terminiert" : `${remaining} offen`}
              </span>
            </div>
            <div style="font-family:var(--serif); font-size:1.05rem; color:var(--moss-ink);">${t.title}</div>
            <div style="font-size:0.8rem; color:var(--ink-muted);">${t.buyerName} · ${t.appointments.length}/${t.sessionsTotal} gewählt</div>
          </button>
        `;
      })
      .join("");
  }

  function renderScheduler() {
    const panel = document.getElementById("schedulerPanel");
    if (!panel) return;

    const ticket = bookedTickets.find((t) => t.code === activeTicketCode);
    if (!ticket) {
      panel.innerHTML = `
        <span class="kicker">Erst buchen, dann Termin wählen</span>
        <h3>Bitte wähle zuerst ein gebuchtes Ticket</h3>
        <p>
          Sobald du im Schritt 1 ein Ticket gebucht hast, erhältst du deinen persönlichen Buchungscode (z. B. <code>KW-26-4821</code>). Mit diesem Code schaltest du hier die freie Terminwahl frei.
        </p>
        <div style="margin-top: 18px;">
          <button type="button" class="btn btn--clay" data-goto-step="buchen">Zum Ticketshop (Schritt 1) &rarr;</button>
        </div>
      `;
      return;
    }

    const catalogItem = TICKET_CATALOG[ticket.ticketId];
    const remaining = ticket.sessionsTotal - ticket.appointments.length;

    const bookedListHtml =
      ticket.appointments.length > 0
        ? `
        <div style="margin-bottom: 22px; padding-bottom: 18px; border-bottom: 1px dashed var(--rule-strong);">
          <span class="margin-key" style="margin-bottom: 8px;">Bestätigte Termine für ${ticket.code}</span>
          ${ticket.appointments
            .map(
              (a, i) => `
            <div class="notice-box is-visible" style="margin-bottom: 10px; padding: 14px 16px;">
              <div style="display:flex; justify-content:space-between; align-items:start; flex-wrap:wrap; gap:10px;">
                <div>
                  <strong>Termin ${i + 1}: ${a.dateFull} · ${a.time}</strong><br />
                  <span style="font-size:0.88rem;">${a.mode}${a.note ? ` · Hinweis: „${a.note}“` : ""}</span>
                </div>
                <button type="button" class="btn btn--line btn--sm" data-download-ics="${ticket.code}" data-appt-index="${i}">
                  Kalender (.ics)
                </button>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      `
        : "";

    if (remaining <= 0) {
      panel.innerHTML = `
        <div class="paper-ticket-top" style="margin-bottom: 18px;">
          <div>
            <span class="kicker">Alles erledigt</span>
            <h3 style="margin:0;">${ticket.title}</h3>
          </div>
          <span class="ticket-status ticket-status--done">Termin bestätigt</span>
        </div>
        ${bookedListHtml}
        <p style="font-size:0.92rem;">
          Alle Termine für dieses Ticket sind verbindlich reserviert. Du erhältst alle Details zusätzlich per E-Mail an <strong>${ticket.buyerEmail}</strong>.
        </p>
        <button type="button" class="btn btn--line btn--sm" data-goto-step="buchen">Weiteres Ticket buchen</button>
      `;
      return;
    }

    const dateSelectorHtml = catalogItem.isGroup
      ? `
        <div>
          <span class="margin-key">Verfügbare Gruppentermine wählen</span>
          <div class="saved-ticket-list" style="margin-top:8px;">
            ${catalogItem.groupDates
              .map(
                (gd, idx) => `
              <button type="button" class="slot-btn ${idx === 0 ? "is-selected" : ""}" style="text-align:left; padding:12px 14px;"
                data-group-date="${gd.full}" data-group-time="${gd.time}">
                <strong>${gd.full}</strong> · ${gd.time}
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : `
        <div>
          <span class="margin-key">Wunschtag wählen</span>
          <div class="date-strip">
            ${INDIVIDUAL_DATES.map(
              (d) => `
              <button type="button" class="date-btn ${d.iso === selectedDateObj.iso ? "is-selected" : ""}" data-pick-date="${d.iso}">
                <strong>${d.label}</strong>
              </button>
            `
            ).join("")}
          </div>
        </div>
        <div>
          <span class="margin-key">Uhrzeit wählen</span>
          <div class="slot-grid">
            ${INDIVIDUAL_TIMES.map(
              (t) => `
              <button type="button" class="slot-btn ${t === selectedTimeStr ? "is-selected" : ""}" data-pick-time="${t}">
                ${t}
              </button>
            `
            ).join("")}
          </div>
        </div>
      `;

    panel.innerHTML = `
      <div class="paper-ticket-top" style="margin-bottom: 18px;">
        <div>
          <span class="kicker">Ticket ${ticket.code} · ${remaining} von ${ticket.sessionsTotal} offen</span>
          <h3 style="margin:0;">${ticket.title}</h3>
        </div>
        <span class="ticket-status">Termin wählen</span>
      </div>
      ${bookedListHtml}
      <form id="scheduleConfirmForm" class="form-stack">
        <div class="field">
          <label for="scheduleMode">Wie / wo möchten wir uns treffen?</label>
          <select id="scheduleMode">
            ${catalogItem.modes.map((m) => `<option value="${m}">${m}</option>`).join("")}
          </select>
        </div>
        ${dateSelectorHtml}
        <div class="field">
          <label for="scheduleNote">Kurzer Hinweis für Klara (optional)</label>
          <input id="scheduleNote" type="text" placeholder="z. B. mit Kinderwagen, Wunsch-Treffpunkt in Trier …" />
        </div>
        <div>
          <button type="submit" class="btn btn--clay">Termin verbindlich festlegen</button>
        </div>
      </form>
    `;

    const scheduleForm = document.getElementById("scheduleConfirmForm");
    if (scheduleForm) {
      scheduleForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const mode = document.getElementById("scheduleMode").value;
        const note = document.getElementById("scheduleNote").value.trim();

        let dateFull = selectedDateObj.full;
        let timeStr = selectedTimeStr;
        let isoDate = selectedDateObj.iso;

        if (catalogItem.isGroup) {
          const activeGroupBtn = panel.querySelector("[data-group-date].is-selected");
          dateFull = activeGroupBtn ? activeGroupBtn.dataset.groupDate : catalogItem.groupDates[0].full;
          timeStr = activeGroupBtn ? activeGroupBtn.dataset.groupTime : catalogItem.groupDates[0].time;
          isoDate = "20270121";
        }

        ticket.appointments.push({
          dateFull,
          time: timeStr,
          iso: isoDate,
          mode,
          note,
        });
        saveBookedTickets();
        updateStep2Badge();
        renderSavedTickets();
        renderScheduler();
      });
    }
  }

  function downloadICS(ticketCode, apptIndex) {
    const ticket = bookedTickets.find((t) => t.code === ticketCode);
    if (!ticket || !ticket.appointments[apptIndex]) return;
    const appt = ticket.appointments[apptIndex];
    const hourMatch = appt.time.match(/(\d{2}):(\d{2})/);
    const hh = hourMatch ? hourMatch[1] : "10";
    const mm = hourMatch ? hourMatch[2] : "00";
    const endH = String(Math.min(22, parseInt(hh, 10) + 1)).padStart(2, "0");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Klara Weber//Ticketshop Trier//DE",
      "BEGIN:VEVENT",
      `UID:${ticket.code}-${apptIndex}@klara-weber.de`,
      `DTSTART:${appt.iso}T${hh}${mm}00`,
      `DTEND:${appt.iso}T${endH}${mm}00`,
      `SUMMARY:${ticket.title} — Klara Weber`,
      `LOCATION:${appt.mode}`,
      `DESCRIPTION:Buchungscode: ${ticket.code}\\nKontakt: kontakt@klara-weber.de`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Klara-Weber-${ticket.code}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ------------------------------------------------------------------------
     Global Click Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener("click", (event) => {
    const buyTrigger = event.target.closest("[data-buy-ticket]");
    if (buyTrigger) {
      event.preventDefault();
      const ticketId = buyTrigger.dataset.buyTicket;
      setActivePage("ticketshop");
      setShopStep("buchen");
      addToCart(ticketId);
      return;
    }

    const addBtn = event.target.closest("[data-add-ticket]");
    if (addBtn) {
      event.preventDefault();
      addToCart(addBtn.dataset.addTicket);
      const oldText = addBtn.textContent;
      addBtn.textContent = "Auf dem Zettel ✓";
      setTimeout(() => {
        addBtn.textContent = oldText;
      }, 1100);
      return;
    }

    const qtyBtn = event.target.closest("[data-qty-id]");
    if (qtyBtn) {
      updateQty(qtyBtn.dataset.qtyId, parseInt(qtyBtn.dataset.qtyDelta, 10));
      return;
    }

    const stepBtn = event.target.closest("[data-shop-step]");
    if (stepBtn) {
      setShopStep(stepBtn.dataset.shopStep);
      return;
    }

    const gotoStep = event.target.closest("[data-goto-step]");
    if (gotoStep) {
      setShopStep(gotoStep.dataset.gotoStep);
      return;
    }

    const filterBtn = event.target.closest("[data-shop-filter]");
    if (filterBtn) {
      const filter = filterBtn.dataset.shopFilter;
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("is-active"));
      filterBtn.classList.add("is-active");
      document.querySelectorAll(".ticket-row").forEach((row) => {
        row.classList.toggle("is-hidden", filter !== "all" && row.dataset.cat !== filter);
      });
      return;
    }

    const schedCodeBtn = event.target.closest("[data-schedule-code]");
    if (schedCodeBtn) {
      activeTicketCode = schedCodeBtn.dataset.scheduleCode;
      const codeInput = document.getElementById("lookupCodeInput");
      if (codeInput) codeInput.value = activeTicketCode;
      setShopStep("termin");
      window.scrollTo({ top: 140, behavior: "smooth" });
      return;
    }

    const selectTicketBtn = event.target.closest("[data-select-ticket]");
    if (selectTicketBtn) {
      activeTicketCode = selectTicketBtn.dataset.selectTicket;
      const codeInput = document.getElementById("lookupCodeInput");
      if (codeInput) codeInput.value = activeTicketCode;
      renderSavedTickets();
      renderScheduler();
      return;
    }

    const datePickBtn = event.target.closest("[data-pick-date]");
    if (datePickBtn) {
      const found = INDIVIDUAL_DATES.find((d) => d.iso === datePickBtn.dataset.pickDate);
      if (found) {
        selectedDateObj = found;
        document.querySelectorAll("[data-pick-date]").forEach((b) => b.classList.remove("is-selected"));
        datePickBtn.classList.add("is-selected");
      }
      return;
    }

    const timePickBtn = event.target.closest("[data-pick-time]");
    if (timePickBtn) {
      selectedTimeStr = timePickBtn.dataset.pickTime;
      document.querySelectorAll("[data-pick-time]").forEach((b) => b.classList.remove("is-selected"));
      timePickBtn.classList.add("is-selected");
      return;
    }

    const groupDateBtn = event.target.closest("[data-group-date]");
    if (groupDateBtn) {
      document.querySelectorAll("[data-group-date]").forEach((b) => b.classList.remove("is-selected"));
      groupDateBtn.classList.add("is-selected");
      return;
    }

    const icsBtn = event.target.closest("[data-download-ics]");
    if (icsBtn) {
      downloadICS(icsBtn.dataset.downloadIcs, parseInt(icsBtn.dataset.apptIndex, 10));
      return;
    }

    const pageTrigger = event.target.closest("[data-page-target]");
    if (pageTrigger) {
      event.preventDefault();
      const targetPage = pageTrigger.dataset.pageTarget;
      const scrollTo = pageTrigger.dataset.scrollTo || null;
      const presetTopic = pageTrigger.dataset.presetTopic || null;

      setActivePage(targetPage, scrollTo);

      if (presetTopic) {
        const topicSelect = document.getElementById("contactTopic");
        if (topicSelect) topicSelect.value = presetTopic;
      }
      return;
    }

    const scrollTrigger = event.target.closest("[data-scroll-only]");
    if (scrollTrigger) {
      event.preventDefault();
      const targetEl = document.getElementById(scrollTrigger.dataset.scrollOnly);
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const modalOpenTrigger = event.target.closest("[data-open-booking]");
    if (modalOpenTrigger) {
      event.preventDefault();
      openBookingModal();
    }
  });

  // Code lookup form in Step 2
  const lookupForm = document.getElementById("codeLookupForm");
  const lookupError = document.getElementById("lookupError");
  if (lookupForm) {
    lookupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputVal = document.getElementById("lookupCodeInput").value.trim().toUpperCase();
      const match = bookedTickets.find((t) => t.code.toUpperCase() === inputVal);
      if (match) {
        if (lookupError) lookupError.style.display = "none";
        activeTicketCode = match.code;
        renderSavedTickets();
        renderScheduler();
      } else if (lookupError) {
        lookupError.style.display = "block";
      }
    });
  }

  // Checkout form submit
  const checkoutForm = document.getElementById("shopCheckoutForm");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  }

  // Mobile Menu Toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // FAQ Accordions
  document.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const expanded = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(expanded));
    });
  });

  // Contact Form
  const contactForm = document.getElementById("contactForm");
  const contactSuccess = document.getElementById("contactSuccess");
  if (contactForm && contactSuccess) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("contactName").value.trim();
      const topicVal = document.getElementById("contactTopic").value;
      contactForm.style.display = "none";
      contactSuccess.querySelector("[data-confirm-name]").textContent = nameVal || "dir";
      contactSuccess.querySelector("[data-confirm-topic]").textContent = topicVal;
      contactSuccess.classList.add("is-visible");
    });
  }

  const resetFormBtn = document.getElementById("resetContactForm");
  if (resetFormBtn && contactForm && contactSuccess) {
    resetFormBtn.addEventListener("click", () => {
      contactForm.reset();
      contactForm.style.display = "grid";
      contactSuccess.classList.remove("is-visible");
    });
  }

  // Quick Kennenlerngespräch Modal
  const bookingModal = document.getElementById("bookingModal");
  const bookingClose = document.getElementById("bookingClose");
  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  let modalSelectedSlot = "Dienstag, 10:00 Uhr";

  function openBookingModal() {
    if (!bookingModal) return;
    bookingModal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeBookingModal() {
    if (!bookingModal) return;
    bookingModal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  if (bookingClose) bookingClose.addEventListener("click", closeBookingModal);
  if (bookingModal) {
    bookingModal.addEventListener("click", (e) => {
      if (e.target === bookingModal) closeBookingModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeBookingModal();
  });

  document.querySelectorAll("#bookingModal .slot-btn").forEach((slotBtn) => {
    slotBtn.addEventListener("click", () => {
      document.querySelectorAll("#bookingModal .slot-btn").forEach((b) => b.classList.remove("is-selected"));
      slotBtn.classList.add("is-selected");
      modalSelectedSlot = slotBtn.dataset.slot;
    });
  });

  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const channel = document.getElementById("bookingChannel").value;
      bookingForm.style.display = "none";
      bookingSuccess.querySelector("[data-booked-slot]").textContent = `${modalSelectedSlot} (${channel})`;
      bookingSuccess.classList.add("is-visible");
    });
  }

  const resetBookingBtn = document.getElementById("resetBookingBtn");
  if (resetBookingBtn && bookingForm && bookingSuccess) {
    resetBookingBtn.addEventListener("click", () => {
      bookingForm.reset();
      bookingForm.style.display = "grid";
      bookingSuccess.classList.remove("is-visible");
      closeBookingModal();
    });
  }

  // Init
  renderCart();
  updateStep2Badge();
  const initialHash = window.location.hash.replace("#", "") || "start";
  setActivePage(initialHash);
})();
