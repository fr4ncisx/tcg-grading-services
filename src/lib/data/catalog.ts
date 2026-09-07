export interface Game {
  id: number;
  name: string;
  code: string;
}

export interface CardSet {
  id: number;
  gameId: number;
  name: string;
  code: string;
  year: number;
}

export interface Card {
  id: number;
  setId: number;
  name: string;
  number: string;
  rarity: string;
  variant?: string;
  image?: string;
}

export const games: Game[] = [
  { id: 1, name: "Pokémon", code: "PKMN" },
  { id: 2, name: "Yu-Gi-Oh!", code: "YGO" },
  { id: 3, name: "One Piece", code: "OP" },
  { id: 4, name: "Lorcana", code: "LOR" },
  { id: 5, name: "Fútbol — Panini", code: "PNI" },
];

export const sets: CardSet[] = [
  {
    id: 1,
    gameId: 1,
    name: "Scarlet & Violet - Base",
    code: "SVI",
    year: 2023,
  },
  { id: 2, gameId: 1, name: "Paldea Evolved", code: "PAL", year: 2023 },
  {
    id: 3,
    gameId: 1,
    name: "Scarlet & Violet - 151",
    code: "SV151",
    year: 2023,
  },
  { id: 4, gameId: 1, name: "SVP Black Star Promos", code: "SVP", year: 2023 },
  { id: 5, gameId: 2, name: "Legacy of Destruction", code: "LEDE", year: 2024 },
  { id: 6, gameId: 3, name: "OP-01 Romance Dawn", code: "OP01", year: 2023 },
  {
    id: 7,
    gameId: 5,
    name: "Catar 2022 — Álbum Oficial",
    code: "QA22",
    year: 2022,
  },
  { id: 9, gameId: 1, name: "Obsidian Flames", code: "OBS", year: 2023 },
];

export const cards: Card[] = [
  {
    id: 1,
    setId: 3,
    name: "Charizard ex",
    number: "125/197",
    rarity: "Double Rare",
    image: "/cards/charizard-ex-front.webp",
  },
  {
    id: 2,
    setId: 3,
    name: "Pikachu with Grey Felt Hat",
    number: "085",
    rarity: "Promo",
    variant: "Van Gogh Museum",
    image: "/images/pikachu-van-gogh-official.webp",
  },
  {
    id: 3,
    setId: 2,
    name: "Umbreon VMAX",
    number: "215/203",
    rarity: "Secret Rare",
    image: "/cards/umbreon-vmax-front.webp",
  },
  {
    id: 4,
    setId: 2,
    name: "Rayquaza VMAX",
    number: "218/203",
    rarity: "Secret Rare",
    image: "/cards/rayquaza-vmax-front.webp",
  },
  {
    id: 5,
    setId: 1,
    name: "Miraidon ex",
    number: "025/165",
    rarity: "Double Rare",
    image: "/cards/charizard-ex-front.webp",
  },
  {
    id: 6,
    setId: 3,
    name: "Cynthia",
    number: "184/197",
    rarity: "Illustration Rare",
    image: "/cards/umbreon-vmax-front.webp",
  },
  {
    id: 7,
    setId: 5,
    name: "Blue-Eyes White Dragon",
    number: "LEDE-EN001",
    rarity: "Quarter Century Secret",
    image: "/images/pikachu-van-gogh-official.webp",
  },
  {
    id: 12,
    setId: 6,
    name: "Monkey D. Luffy",
    number: "OP01-001",
    rarity: "Leader",
    image: "/images/pikachu-van-gogh-official.webp",
  },
  ...Array.from({ length: 45 }, (_, i) => ({
    id: 13 + i,
    setId: i % 2 === 0 ? 1 : 3,
    name: `Pokémon Común ${i + 1}`,
    number: String(i + 10).padStart(3, "0") + "/165",
    rarity: i % 3 === 0 ? "Common" : "Uncommon",
    image: "/cards/pikachu-front.webp",
  })),
  {
    id: 58,
    setId: 7,
    name: "Lionel Messi — Argentina",
    number: "ARG-10",
    rarity: "Holo Panini",
    image: "/cards/charizard-ex-front.webp",
  },
  {
    id: 75,
    setId: 7,
    name: "Lionel Messi",
    number: "ARG20",
    rarity: "Cromo base",
    image: "/cards/pikachu-front.webp",
  },
  {
    id: 76,
    setId: 7,
    name: "Ángel Di María ARG20",
    number: "ARG20-DMA",
    rarity: "Holo",
    image: "/cards/mewtwo-ex-front.webp",
  },
];

export function cardNameFor(cardId: number): string | undefined {
  return cards.find((c) => c.id === cardId)?.name;
}
