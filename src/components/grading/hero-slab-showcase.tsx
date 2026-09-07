"use client";

import { AcrylicShowcase } from "@/components/grading/acrylic-showcase";

export function HeroSlabShowcase() {
  return (
    <div className="relative mx-auto flex flex-col items-center justify-center">
      <AcrylicShowcase
        cardName="Mewtwo ex"
        cardDetails="Scarlet & Violet: 151 · 2023"
        rarityDetails="#205/165 · Special Illustration Rare"
        gradeValue={10}
        gradeLetter="R★"
        gradeName="Royal Pristine"
        serialNumber="84920194"
        imageSrc="/images/mewtwo-ex-card.webp"
        subgrades={{
          centering: 10,
          corners: 10,
          edges: 10,
          surface: 10,
          ink: 10,
        }}
      />
    </div>
  );
}
