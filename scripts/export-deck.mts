/**
 * Export a carousel's slides as numbered PNGs, without starting the app.
 *
 *   pnpm export:deck                      # lists the carousels
 *   pnpm export:deck <name-or-id> <dir>   # writes <dir>/01.png, 02.png, ...
 *   pnpm export:deck <dir>/source/carousel.json <dir>   # restores it first
 *
 * <dir>/source keeps a copy of the carousel and its assets, so a folder of
 * slides can be rebuilt where this checkout's projects/ does not have it.
 * An existing project is never overwritten: it is the one being edited.
 */
import { cp, mkdir, readdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { getBrand } from "@/lib/brand";
import { closeBrowser, exportAllSlides, resolveTheme } from "@/lib/export-slides";
import { readCarousel } from "@/lib/projects";

const [argument, dir] = process.argv.slice(2);
let query = argument;
if (query?.endsWith(".json")) {
  const source = path.dirname(path.resolve(query));
  const { id } = JSON.parse(await readFile(query, "utf8")) as { id: string };
  if (!/^[\w-]+$/.test(id)) throw new Error(`Unexpected carousel id: ${id}`);
  if (!(await readCarousel(id))) await cp(source, path.join("projects", id), { recursive: true });
  query = id;
}
const carousels = (
  await Promise.all((await readdir("projects").catch(() => [])).map((id) => readCarousel(id)))
).filter((c) => c !== null);
const found = carousels.filter(
  (c) => query && (c.id.startsWith(query) || c.name.toLowerCase().includes(query.toLowerCase()))
);

if (!dir || found.length !== 1) {
  for (const c of carousels) console.log(`${c.id}  ${c.slides.length} slides  ${c.name}`);
  console.log("\nUsage: pnpm export:deck <name-or-id> <dir>");
  process.exit(query ? 1 : 0);
}

const carousel = found[0];
const brand = await getBrand();
const images = await exportAllSlides(
  carousel.slides,
  await resolveTheme(carousel.themeId),
  carousel.aspectRatio,
  {
    brand: {
      name: brand.authorName || brand.name || undefined,
      logoUrl: brand.logoPath ?? undefined,
    },
  }
);
await mkdir(dir, { recursive: true });
for (const [i, { buffer }] of images.entries()) {
  await writeFile(path.join(dir, `${String(i + 1).padStart(2, "0")}.png`), buffer);
}
await closeBrowser();
const project = path.join("projects", carousel.id);
for (const part of ["carousel.json", "assets"]) {
  await cp(path.join(project, part), path.join(dir, "source", part), { recursive: true, force: true }).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    }
  );
}
console.log(`${images.length} slides -> ${path.resolve(dir)}`);
