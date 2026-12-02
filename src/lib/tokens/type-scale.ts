/**
 * Syke type scale (DM Sans). The CSS in src/app/globals.css defines these as
 * Tailwind text sizes (class = `text-<token>`); this list mirrors it for the
 * design preview and is checked against the CSS by tokens.test.ts.
 */
export const typeScale = [
  { token: "link", label: "Link default", weight: 600, size: 14, line: 22, cls: "text-link underline underline-offset-2", usage: "Used in line with default body, or when you need a smaller link." },
  { token: "link-lg", label: "Link large", weight: 600, size: 14, line: 24, cls: "text-link-lg", usage: "Used in line with large body, or when you need a large link." },
  { token: "body-bold", label: "Body default bold", weight: 600, size: 14, line: 22, cls: "text-body-bold", usage: "Emphasises and highlights important words or small titles. Used in expressive components, such as buttons and links." },
  { token: "body", label: "Body default", weight: 400, size: 14, line: 22, cls: "text-body", usage: "When you need something a little smaller than large, or to complement large body." },
  { token: "body-lg-bold", label: "Body large bold", weight: 600, size: 16, line: 24, cls: "text-body-lg-bold", usage: "Emphasises and highlights important words or small titles. Used in expressive components, such as buttons and links." },
  { token: "body-lg", label: "Body large", weight: 400, size: 16, line: 24, cls: "text-body-lg", usage: "Used for paragraphs. Pairs with screen title and section title." },
  { token: "title-group", label: "Title group", weight: 500, size: 14, line: 20, cls: "text-title-group", usage: "Titles for groups of items or rows." },
  { token: "title-body", label: "Title body", weight: 600, size: 18, line: 24, cls: "text-title-body", usage: "Designed for sections within sections to increase the information hierarchy." },
  { token: "title-subsection", label: "Title subsection", weight: 600, size: 22, line: 28, cls: "text-title-subsection", usage: "Handy for dividing your screen into sections. Pairs perfectly with large body." },
  { token: "title-screen", label: "Title screen", weight: 600, size: 30, line: 34, cls: "text-title-screen", usage: "Used for the main screen title, should be used only once per screen. Pairs with large body." },
] as const

export const weightName: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "Semi Bold" }
