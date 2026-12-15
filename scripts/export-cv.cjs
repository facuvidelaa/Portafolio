// Requiere Playwright y Chrome instalado, o BROWSER_EXECUTABLE.
const { chromium } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

async function exportCv() {
  const root = path.resolve(__dirname, "..");
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.BROWSER_EXECUTABLE
      ? { executablePath: process.env.BROWSER_EXECUTABLE }
      : { channel: "chrome" }),
  });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(root, "cv.html")).href);
    await page.locator(".portrait").evaluate((photo) => photo.decode());
    const options = {
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      displayHeaderFooter: false,
    };
    for (const suffix of ["", "-ats"]) {
      await page.evaluate((plain) => document.body.classList.toggle("plain", plain), Boolean(suffix));
      const name = suffix ? "cv-facundo-videla-ats.pdf" : "Facundo_Videla_Desarrollador_Full_Stack.pdf";
      const file = path.join(root, "assets", name);
      await page.pdf({ ...options, path: file });
      // Conservar el enlace de descarga anterior.
      if (!suffix) await require("node:fs/promises").copyFile(file, path.join(root, "assets", "cv-facundo-videla.pdf"));
      console.log("CV exportado", file);
    }
  } finally {
    await browser.close();
  }
}
exportCv().catch((error) => { console.error(error); process.exitCode = 1; });
