export function scoreDeal(input: {
  price: number;
  pricePrev?: number;
  discountPct?: number;
  freeShipping?: boolean;
  sellerTrusted?: boolean;
  isHistoricLow?: boolean;
}): number {
  const discount = input.discountPct ?? (
    input.pricePrev && input.pricePrev > input.price 
      ? ((input.pricePrev - input.price) / input.pricePrev) * 100
      : 0
  );

  let s = 0;
  s += discount * 1.5;
  if (input.isHistoricLow) s += 20;
  if (input.freeShipping) s += 5;
  if (input.sellerTrusted) s += 8;

  // Penalização básica se desconto ~0
  if (discount < 5) s -= 3;

  return Math.round(s * 10) / 10;
}