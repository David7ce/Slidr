import { validateSlideContent } from "@/lib/slides/schema";

const slide = (logo: string) => ({ type: "choices", title: "Pick", items: [{ title: "A", logo }, { title: "B" }] });

test("a logo must be an image uploaded to a project", () => {
  expect(validateSlideContent(slide("/api/projects/abc-1/assets/pi.png")).ok).toBe(true);
  expect(validateSlideContent(slide("https://example.com/pi.png")).ok).toBe(false);
  expect(validateSlideContent(slide("/api/projects/abc-1/assets/../../x.png")).ok).toBe(false);
});
