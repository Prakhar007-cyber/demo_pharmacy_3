import { pageCount } from "./history";
import { priceLists } from "./prices/repository";

/** Parameters for the static pages, shared by both languages. */
export async function dateParams() {
  return (await priceLists.listDates()).map((date) => ({ date }));
}
export async function datePageParams() {
  const all = await Promise.all((await priceLists.listDates()).map(async (date) => {
    const list = (await priceLists.getList(date))!;
    return Array.from({ length: pageCount(list.items.length) }, (_, i) => ({ date, page: String(i + 1) }));
  }));
  return all.flat();
}
