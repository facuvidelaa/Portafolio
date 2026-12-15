const printButton = document.querySelector("#print-cv");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
}

const viewer = document.querySelector("dialog");
if (viewer?.showModal) {
  for (const link of document.querySelectorAll(".preview")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = viewer.querySelector("img");
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  }
}
