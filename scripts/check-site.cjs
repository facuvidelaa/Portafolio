const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..");
const output = path.join(root, "tmp", "checks");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".pdf": "application/pdf" };

async function main() {
  await fs.mkdir(output, { recursive: true });
  const server = http.createServer(async (req, res) => {
    try {
      const file = path.resolve(root, "." + new URL(req.url, "http://localhost").pathname.replace(/\/$/, "/index.html"));
      if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
      const data = await fs.readFile(file);
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" }).end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : { channel: "chrome" }) });
    const errors = [];
    for (const width of [320, 390, 768, 980, 1024, 1280, 1440]) {
      for (const route of ["index.html", "cv.html"]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
        await page.goto(`${url}/${route}`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        assert.equal(overflow, false, `Desbordamiento horizontal: ${route} a ${width}px`);
        if (route === "index.html") {
          for (const img of await page.locator(".preview-window img").all()) {
            await img.scrollIntoViewIfNeeded();
            await img.evaluate((el) => el.decode());
          }
          assert.equal(await page.locator(".preview-window img").evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0)), true, "Capturas de proyectos cargadas");
        }
        if ([390, 1440].includes(width)) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({ path: path.join(output, `${route}-${width}.png`), fullPage: true });
        }
        await page.close();
      }
    }
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await page.goto(url);
    const menu = page.locator(".menu-toggle");
    await menu.click();
    assert.equal(await menu.getAttribute("aria-label"), "Cerrar menú");
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.equal(await menu.evaluate((el) => el === document.activeElement), true);
    await menu.click();
    await page.locator('.site-nav a[href="#proyectos"]').click();
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    const anchor = await page.evaluate(() => ({ target: document.querySelector("#proyectos").getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom }));
    assert.ok(anchor.target >= anchor.header, "El encabezado no tapa el destino del enlace");
    await page.locator('#contact-form input[name="name"]').fill("   ");
    await page.locator('#contact-form input[name="email"]').fill("prueba@example.com");
    await page.locator('#contact-form textarea').fill("Un sistema de gestión");
    await page.evaluate(() => { window.open = () => null; }); // Simula una ventana bloqueada; no envía mensajes.
    await page.locator('#contact-form button').click();
    assert.equal(await page.locator('[name="name"]').evaluate((el) => el.validity.customError), true);
    assert.equal(await page.locator("#whatsapp-fallback").isVisible(), false);
    await page.locator('[name="name"]').fill("María & Juan");
    await page.locator('#contact-form button').click();
    assert.equal(await page.locator("#whatsapp-fallback").isVisible(), true);
    const fallback = new URL(await page.locator("#whatsapp-fallback").getAttribute("href"));
    assert.equal(fallback.hostname, "wa.me");
    assert.ok(fallback.searchParams.get("text").includes("María & Juan"));
    assert.ok(fallback.searchParams.get("text").includes("Un sistema de gestión"));
    await page.locator("textarea").fill("Otro mensaje");
    assert.equal(await page.locator("#whatsapp-fallback").isVisible(), false);
    await page.close();
    for (const mode of ["disabled", "blocked", "no-observer"]) {
      const context = await browser.newContext({ javaScriptEnabled: mode !== "disabled", viewport: { width: 390, height: 844 } });
      if (mode === "blocked") await context.route("**/script.js", (route) => route.abort());
      if (mode === "no-observer") await context.addInitScript(() => { delete window.IntersectionObserver; });
      const p = await context.newPage();
      await p.goto(url);
      const visible = await p.locator(".reveal, .reveal-list > *").evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === "1"));
      assert.equal(visible, true, `Contenido visible: ${mode}`);
      if (mode !== "no-observer") assert.equal(await p.locator('.site-nav a[href="cv.html"]').isVisible(), true);
      await context.close();
    }
    const animated = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await animated.goto(url);
    for (const section of await animated.locator(".reveal, .reveal-list").all()) {
      await section.scrollIntoViewIfNeeded();
      await section.waitFor({ state: "visible" });
      await animated.waitForFunction((element) => element.classList.contains("is-visible"), await section.elementHandle());
    }
    await animated.close();
    assert.deepEqual(errors, [], "Sin errores JavaScript ni recursos faltantes");
    console.log("OK: 14 layouts, capturas, menú, anclas, formulario, ventanas bloqueadas, contenido sin JS y animaciones.");
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
