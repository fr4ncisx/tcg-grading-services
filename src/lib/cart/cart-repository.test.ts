import { describe, expect, it } from "vitest";
import { LocalStorageCartRepository } from "./cart-repository";

function memStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => map.set(k, v),
    removeItem: (k: string) => map.delete(k),
    clear: () => map.clear(),
  } as unknown as Storage;
}

describe("cart-repository", () => {
  it("persiste y recupera items", () => {
    const repo = new LocalStorageCartRepository(memStorage());
    repo.set([{ cardId: 1, quantity: 2 }]);
    expect(repo.get()).toEqual([{ cardId: 1, quantity: 2 }]);
    repo.clear();
    expect(repo.get()).toEqual([]);
  });

  it("add acumula cantidades por cardId", () => {
    const repo = new LocalStorageCartRepository(memStorage());
    repo.add({ cardId: 1, quantity: 1 });
    repo.add({ cardId: 1, quantity: 2 });
    expect(repo.get()).toEqual([{ cardId: 1, quantity: 3 }]);
  });
});
