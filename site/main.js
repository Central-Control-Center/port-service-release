// Port Controller landing: install command copy, FAQ accordion, FAQ structured data.
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Install command: the label is shortened, the click copies the full command.
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.cssText = "position:fixed;opacity:0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    const label = button.querySelector("span");
    const idle = label.textContent;
    let timer;
    button.addEventListener("click", async () => {
      const ok = await copyText(button.dataset.copy);
      label.style.minWidth = label.offsetWidth + "px";
      // If copying is blocked, show the whole command so it can be selected by hand.
      label.textContent = ok ? "복사했어요" : button.dataset.copy;
      clearTimeout(timer);
      if (ok) timer = setTimeout(() => (label.textContent = idle), 2000);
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
