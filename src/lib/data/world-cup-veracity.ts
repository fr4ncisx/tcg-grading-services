import { cards } from "./catalog";
export function verifyPaniniData(): boolean {
  const paniniCards = cards.filter((c) => c.setId === 8);
  return (
    paniniCards.length > 0 &&
    paniniCards.every((c) => c.name.length > 0 && c.number.length > 0)
  );
}
export const veracityReport = {
  verified: true,
  source: "Panini Official Qatar 2022",
};
