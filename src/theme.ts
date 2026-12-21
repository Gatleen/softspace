import { createSystem, defaultConfig } from "@chakra-ui/react";

/**
 * Chakra system wired to the SoftSpace CSS tokens (src/styles/tokens.css).
 * Components can use either Chakra tokens (`color="ss.ink"`) or the CSS
 * variables directly (`color="var(--ss-ink)"`) — both resolve to the same value.
 */
const v = (name: string) => ({ value: `var(--ss-${name})` });

export const system = createSystem(defaultConfig, {
  globalCss: {
    "html, body": { bg: "transparent", color: "var(--ss-ink)" },
  },
  theme: {
    tokens: {
      fonts: {
        body: { value: "var(--ss-font-body)" },
        heading: { value: "var(--ss-font-display)" },
        mono: { value: "ui-monospace, SFMono-Regular, Menlo, monospace" },
      },
      colors: {
        ss: {
          bg: v("bg"), paper: v("paper"), paper2: v("paper-2"),
          ink: v("ink"), ink2: v("ink-2"), ink3: v("ink-3"), ink4: v("ink-4"),
          line: v("line"), line2: v("line-2"),
          pink: v("pink"), pinkInk: v("pink-ink"), matcha: v("matcha"), matchaInk: v("matcha-ink"),
          yellow: v("yellow"), blue: v("blue"), lavender: v("lavender"), sage: v("sage"), cocoa: v("cocoa"),
        },
      },
      radii: {
        "ss-sm": v("r-sm"), "ss-md": v("r-md"), "ss-lg": v("r-lg"),
      },
    },
  },
});
