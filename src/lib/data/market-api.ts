export async function fetchMarketValue(
  cardName: string,
): Promise<{ average: number; currency: string }> {
  let hash = 0;
  for (let i = 0; i < cardName.length; i++)
    hash = (hash * 31 + cardName.charCodeAt(i)) % 100000;
  const average = 50000 + (hash % 150000);
  return { average, currency: "ARS" };
}
