/* ==========================================================================
   Klara Weber — Client-Side Navigation, Booking Modal & Form Interactions
   ========================================================================== */

(function () {
  const pages = Array.from(document.querySelectorAll(".page-view"));
  const navButtons = Array.from(document.querySelectorAll("[data-page-target]"));
  const mobileNav = document.getElementById("mobileNav");
  const menuToggle = document.getElementById("menuToggle");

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
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Page & section navigation clicks
  document.addEventListener("click", (event) => {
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
      return;
    }
  });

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

  // Contact Form Submission (Prototype Feedback)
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

  // Booking Modal (Kostenloses Kennenlerngespräch)
  const bookingModal = document.getElementById("bookingModal");
  const bookingClose = document.getElementById("bookingClose");
  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  let selectedSlot = "Dienstag, 10:00 Uhr";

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

  document.querySelectorAll(".slot-btn").forEach((slotBtn) => {
    slotBtn.addEventListener("click", () => {
      document.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("is-selected"));
      slotBtn.classList.add("is-selected");
      selectedSlot = slotBtn.dataset.slot;
    });
  });

  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const channel = document.getElementById("bookingChannel").value;
      bookingForm.style.display = "none";
      bookingSuccess.querySelector("[data-booked-slot]").textContent = `${selectedSlot} (${channel})`;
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

  // Initial Hash Load
  const initialHash = window.location.hash.replace("#", "") || "start";
  setActivePage(initialHash);
})();
