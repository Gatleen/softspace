import type { PixelIconName } from "./pixelIcons.generated";

export type DeckId =
  | "cozy_desk" | "matcha_cafe" | "cute_animals" | "flower_garden" | "sweet_treats"
  | "magical_nights" | "stationery_shop" | "christmas" | "springtime" | "little_bakery";

export interface MemoryDeck {
  id: DeckId;
  name: string;
  blurb: string;
  cover: PixelIconName;
  /** Card-back colours: base, pattern stripe, and soft wash for the deck tile */
  back: string;
  pattern: string;
  wash: string;
  icons: PixelIconName[]; // 12 — enough for the largest board
}

export const MEMORY_DECKS: MemoryDeck[] = [
  { id: "cozy_desk", name: "Cozy Desk", blurb: "Lamps, laptops and a teddy for company", cover: "desk_lamp",
    back: "#F6D365", pattern: "#E2B13E", wash: "var(--ss-yellow-50)",
    icons: ["laptop", "desk_lamp", "pencil", "notebook", "coffee_mug", "potted_plant", "headphones", "camera", "closed_journal", "music_note", "teddy_bear", "yarn_ball"] },
  { id: "matcha_cafe", name: "Matcha Café", blurb: "Whisked, sipped and nibbled", cover: "matcha_latte",
    back: "#A8D5A2", pattern: "#7DB774", wash: "var(--ss-matcha-50)",
    icons: ["matcha_latte", "teacup", "teapot", "matcha_whisk", "matcha_leaf", "dango", "onigiri", "boba_tea", "macaron", "croissant", "cookie", "pudding"] },
  { id: "cute_animals", name: "Cute Animals", blurb: "Soft friends with squishy cheeks", cover: "cat",
    back: "#F8C8DC", pattern: "#EC9DBE", wash: "var(--ss-pink-50)",
    icons: ["cat", "bunny", "duck", "bear", "hamster", "chick", "frog", "panda", "penguin", "fox", "puppy", "pig"] },
  { id: "flower_garden", name: "Flower Garden", blurb: "Blooms, bugs and a sleepy snail", cover: "sunflower",
    back: "#BFD8B8", pattern: "#98BB8F", wash: "var(--ss-sage-50)",
    icons: ["sunflower", "tulip", "rose", "daisy", "mushroom", "butterfly", "potted_plant", "watering_can", "bee", "ladybug", "sprout", "snail"] },
  { id: "sweet_treats", name: "Sweet Treats", blurb: "A sugar rush, but make it cute", cover: "cupcake",
    back: "#FFC6A5", pattern: "#F0A07A", wash: "#FFF1E8",
    icons: ["cupcake", "cookie", "strawberry", "donut", "ice_cream", "lollipop", "candy", "cake_slice", "macaron", "pudding", "heart", "dango"] },
  { id: "magical_nights", name: "Magical Nights", blurb: "Moonlight, potions and wishes", cover: "crescent_moon",
    back: "#B59DE7", pattern: "#8B70C4", wash: "var(--ss-lavender-50)",
    icons: ["crescent_moon", "star", "cloud", "rainbow", "crystal_ball", "potion", "magic_wand", "sparkle", "planet", "shooting_star", "owl", "mushroom"] },
  { id: "stationery_shop", name: "Stationery Shop", blurb: "Every pen you'll never use", cover: "fountain_pen",
    back: "#B8DFF7", pattern: "#86C2E8", wash: "var(--ss-blue-50)",
    icons: ["pencil", "fountain_pen", "notebook", "envelope", "ribbon_bow", "scissors", "paperclip", "eraser", "ruler", "open_book", "sticky_note", "calendar"] },
  { id: "christmas", name: "Christmas Wonderland", blurb: "Snowmen, stockings and cocoa vibes", cover: "christmas_tree",
    back: "#F07468", pattern: "#CC4B45", wash: "var(--ss-danger-50)",
    icons: ["christmas_tree", "snowman", "gift_box", "candy_cane", "gingerbread", "stocking", "bell", "snowflake", "ornament", "mitten", "penguin", "pie"] },
  { id: "springtime", name: "Springtime", blurb: "Fresh petals after the rain", cover: "cherry_blossom",
    back: "#A2E0D3", pattern: "#71C2B1", wash: "#EAF8F4",
    icons: ["tulip", "butterfly", "chick", "rainbow", "cloud", "umbrella", "bunny", "sprout", "egg", "cherry_blossom", "daisy", "bee"] },
  { id: "little_bakery", name: "Little Bakery", blurb: "Warm from the oven", cover: "croissant",
    back: "#E4B97E", pattern: "#C99256", wash: "var(--ss-cocoa-50)",
    icons: ["croissant", "bread_loaf", "baguette", "cupcake", "cookie", "cake_slice", "pie", "rolling_pin", "muffin", "pretzel", "donut", "strawberry"] },
];

export const deckById = (id: string) => MEMORY_DECKS.find((d) => d.id === id) ?? MEMORY_DECKS[0];

export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: Record<Difficulty, { label: string; pairs: number; cols: number; mobileCols: number; multiplier: number; peekMs: number; blurb: string }> = {
  easy:   { label: "Easy",   pairs: 6,  cols: 4, mobileCols: 3, multiplier: 1,   peekMs: 1600, blurb: "12 cards · a quick peek to start" },
  medium: { label: "Medium", pairs: 8,  cols: 4, mobileCols: 4, multiplier: 1.5, peekMs: 0,    blurb: "16 cards · classic" },
  hard:   { label: "Hard",   pairs: 12, cols: 6, mobileCols: 4, multiplier: 2,   peekMs: 0,    blurb: "24 cards · for memory wizards" },
};
