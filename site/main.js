// Port Controller landing: waitlist form, FAQ accordion, FAQ structured data.
(() => {
  "use strict";

  // Waitlist endpoint, set at build time (site/build.mjs).
  // A Google Forms formResponse URL takes the email as a form field (WAITLIST_EMAIL_FIELD, e.g. entry.123456789);
  // any other https URL gets JSON {email, source}.
  const ENDPOINT = "%WAITLIST_ENDPOINT%";
  const EMAIL_FIELD = "%WAITLIST_EMAIL_FIELD%";
  const isGoogleForm = /^https:\/\/docs\.google\.com\/forms\/.+\/formResponse$/.test(ENDPOINT);
  const hasEndpoint = isGoogleForm ? /^entry\.\d+$/.test(EMAIL_FIELD) : /^https:\/\//.test(ENDPOINT);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const MSG = {
    idle: "출시 소식 한 번만 보내요. 광고는 보내지 않아요.",
    invalid: "이메일 주소를 다시 확인해 주세요.",
    sending: "보내는 중이에요…",
    done: "신청됐어요. 출시되면 이 주소로 알려 드릴게요.",
    failed: "지금은 신청을 받지 못했어요. 잠시 후 다시 시도해 주세요.",
    notReady: "아직 신청을 받을 준비 중이에요. 조금만 기다려 주세요.",
  };

  function setNote(form, text, kind) {
    const note = form.querySelector(".waitlist__note");
    note.textContent = text;
    note.classList.toggle("is-error", kind === "error");
    note.classList.toggle("is-success", kind === "success");
  }

  document.querySelectorAll("form.waitlist").forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');

    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        input.removeAttribute("aria-invalid");
        setNote(form, MSG.idle);
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = input.value.trim();
      if (form.elements.company && form.elements.company.value) return; // bot trap
      if (!EMAIL_RE.test(email)) {
        input.setAttribute("aria-invalid", "true");
        setNote(form, MSG.invalid, "error");
        input.focus();
        return;
      }
      if (!hasEndpoint) {
        setNote(form, MSG.notReady, "error");
        return;
      }
      button.disabled = true;
      setNote(form, MSG.sending);
      try {
        if (isGoogleForm) {
          // Google Forms sends no CORS headers, so the response is opaque. A network failure still throws.
          await fetch(ENDPOINT, {
            method: "POST",
            mode: "no-cors",
            body: new URLSearchParams({ [EMAIL_FIELD]: email }),
          });
        } else {
          const res = await fetch(ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ email, source: form.id || "cta" }),
          });
          if (!res.ok) throw new Error(String(res.status));
        }
        form.reset();
        setNote(form, MSG.done, "success");
      } catch {
        setNote(form, MSG.failed, "error");
      } finally {
        button.disabled = false;
      }
    });
  });

  // Nav "출시 알림 받기" scrolls to the hero form and focuses the email field.
  document.querySelectorAll("[data-focus-email]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const input = document.getElementById("email-hero");
      if (!input) return;
      event.preventDefault();
      input.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      input.focus({ preventScroll: true });
    });
  });

  // FAQ accordion: animate height with ease-out 0.3s (Figma prototype value).
  const DURATION = 300;
  const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
  document.querySelectorAll(".faq__item").forEach((item) => {
    const summary = item.querySelector("summary");
    const answer = item.querySelector(".faq__a");
    summary.addEventListener("click", (event) => {
      if (reduceMotion || !answer.animate) return;
      event.preventDefault();
      if (item.dataset.animating) return;
      item.dataset.animating = "1";
      const opening = !item.open;
      if (opening) item.open = true;
      const full = answer.scrollHeight;
      const anim = answer.animate(
        { height: opening ? ["0px", full + "px"] : [full + "px", "0px"], opacity: opening ? [0, 1] : [1, 0] },
        { duration: DURATION, easing: EASE },
      );
      anim.onfinish = () => {
        if (!opening) item.open = false;
        delete item.dataset.animating;
      };
    });
  });

  // FAQPage structured data, built from the visible FAQ so the two never drift.
  const ld = document.getElementById("faq-ld");
  if (ld && !ld.textContent.trim()) {
    const items = [...document.querySelectorAll(".faq__item")].map((item) => ({
      "@type": "Question",
      name: item.querySelector("summary").textContent.trim(),
      acceptedAnswer: { "@type": "Answer", text: item.querySelector(".faq__a").textContent.replace(/\s+/g, " ").trim() },
    }));
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items });
  }
})();
