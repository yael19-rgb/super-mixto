const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
export const money = (n) => mxn.format(Number(n) || 0);
export const fecha = (iso) =>
  new Date(iso).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
