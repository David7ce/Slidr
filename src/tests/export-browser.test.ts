import puppeteer from "puppeteer";
import { exportAllSlides, closeBrowser } from "@/lib/export-slides";
import { getTheme } from "@/lib/themes";
import type { Slide } from "@/types/carousel";

jest.mock("puppeteer", () => ({ launch: jest.fn() }));
jest.mock("sharp", () => () => ({ toColorspace: () => ({ png: () => ({ toBuffer: async () => Buffer.from("png") }) }) }));
jest.mock("@/lib/fonts", () => ({ getInlinedFontCSS: async () => "" }));

test("two exports at once share one browser", async () => {
  const page = { setViewport: jest.fn(), setContent: jest.fn(), evaluate: async () => true, screenshot: async () => Buffer.from(""), close: async () => {} };
  jest.mocked(puppeteer.launch).mockResolvedValue({ connected: true, newPage: async () => page, close: async () => {} } as never);

  const slides = [1, 2, 3, 4].map((n) => ({ id: String(n), type: "quote", order: n - 1, quote: "q" })) as Slide[];
  const theme = (await getTheme("swiss-grid"))!;
  const [images] = await Promise.all([exportAllSlides(slides, theme, "tt-9:16"), exportAllSlides(slides, theme, "tt-9:16")]);
  await closeBrowser();

  expect(images).toHaveLength(4);
  expect(puppeteer.launch).toHaveBeenCalledTimes(1);
});
