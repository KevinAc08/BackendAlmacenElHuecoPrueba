export function calculatePrice(cost, margin) {
  return Math.round((Number(cost) * (1 + Number(margin) / 100)) / 100) * 100;
}

export function calculateAverageCost(previousStock, previousCost, addedQuantity, addedCost) {
  const totalStock = Number(previousStock) + Number(addedQuantity);
  if (totalStock <= 0) return Number(addedCost);
  return Number(((Number(previousStock) * Number(previousCost) + Number(addedQuantity) * Number(addedCost)) / totalStock).toFixed(2));
}
