/** Text only, no arithmetic, so pages can show prices without loading decimal.js. */
export function formatRupees(amount: string): string {
  const negative = amount.startsWith("-");
  const [whole = "0", fraction = ""] = amount.replace("-", "").split(".");
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",");
  return `${negative ? "−" : ""}₹${rest ? `${rest},` : ""}${last3}.${fraction.padEnd(2, "0")}`;
}

export function formatPhone(phone: string): string {
  const m = /^91(\d{5})(\d{5})$/.exec(phone);
  return m ? `+91 ${m[1]} ${m[2]}` : phone;
}
