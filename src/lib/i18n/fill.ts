/** fill("{n} medicines", { n: 5 }) */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
}
export function plural(n: number, forms: { one: string; other: string }): string {
  return fill(n === 1 ? forms.one : forms.other, { n });
}
