import { packList } from "@/lib/prices/packed";
import { toCsv } from "@/lib/prices/parse";
import { priceLists } from "@/lib/prices/repository";
import { packHistory } from "@/lib/prices/timeline";

/** Half a year of weekly lists is enough for the slider, and keeps the file small. */
const HISTORY_LISTS = 26;

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const dates = await priceLists.listDates();
  return [{ file: "history.json" }, ...dates.flatMap((d) => [{ file: `${d}.csv` }, { file: `${d}.json` }])];
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "history.json") {
    const dates = (await priceLists.listDates()).slice(0, HISTORY_LISTS).reverse();
    return Response.json(packHistory(await Promise.all(dates.map(async (d) => (await priceLists.getList(d))!))));
  }
  const [date, type] = file.split(".");
  const list = await priceLists.getList(date!);
  if (!list) return new Response(null, { status: 404 });
  return type === "csv"
    ? new Response(toCsv(list.items), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="price-list-${date}.csv"` } })
    : Response.json(packList(list));
}
