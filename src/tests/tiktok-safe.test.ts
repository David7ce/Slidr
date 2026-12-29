import { renderSlide } from "@/lib/render";
import { getTheme } from "@/lib/themes";
import type { Slide } from "@/types/carousel";

const slide = { id: "1", type: "text", order: 0, title: "Title", body: "Body" } as Slide;

async function render(ratio: "tt-9:16" | "ig-4:5") {
  const theme = await getTheme("terminal-green");
  return renderSlide(slide, theme!, ratio, { index: 1, total: 2, brand: { name: "Brand" } });
}

test("TikTok keeps clear of the app's buttons and of the corner brand", async () => {
  const html = await render("tt-9:16");
  expect(html).toContain("padding:176px 180px 400px 120px");
  expect(html).toContain("top:120px; left:120px");
});

test("other formats keep the same padding on every side", async () => {
  expect(await render("ig-4:5")).toContain("padding:80px 80px 80px 80px");
});
