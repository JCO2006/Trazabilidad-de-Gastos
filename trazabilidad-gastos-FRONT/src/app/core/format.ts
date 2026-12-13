//funcion para el formato de dinero
export function formatMoney(valor: string, moneda: string): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: moneda }).format(Number(valor));
}