const numberFormatter = new Intl.NumberFormat("ar-MA", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMoney = (value: number) =>
  `${numberFormatter.format(value)} د.م`;

export { numberFormatter };
