import type { Lang } from "./lang";

/**
 * Text used by interactive parts. Plain strings only: the server passes one
 * language to the browser, so the other is never downloaded.
 */
const en = {
  lang: "en" as Lang,
  rx: "Prescription needed",
  noRx: "No prescription needed",
  availability: { "in-stock": "In stock", "low-stock": "Low stock", "out-of-stock": "Out of stock" },
  forms: {
    tablet: "Tablet", capsule: "Capsule", injection: "Injection", "iv fluid": "IV fluid", syrup: "Syrup", powder: "Powder", inhalation: "Inhalation",
    drops: "Drops", topical: "Cream, ointment or gel", solution: "Solution", surgical: "Surgical and consumables",
  } as Record<string, string>,
  words: {} as Record<string, string>,
  columns: {
    brand: "Brand", generic: "Generic name", manufacturer: "Manufacturer", pack: "Pack", ptr: "PTR", ptc: "PTC", mrp: "MRP",
    availability: "Availability", form: "Form", strength: "Strength", rx: "Prescription",
  },
  youPay: "you pay",
  stale: "This list is {n} days old. Confirm the current price at the counter.",
  loading: "Loading the price list…",
  loadError: "The price list did not load. Check your connection and try again.",
  retry: "Try again",
  searchLabel: "Medicine name",
  searchHint: "Brand or generic name, in English or Hindi letters",
  searchButton: "Search",
  noMatch: "No medicine in this list matches “{q}”. Check the spelling on the strip or bill, or ask at the counter.",
  matches: { one: "{n} match", other: "{n} matches" },
  allMatches: "See all {n} matches in the price list",
  patientPays: "You pay",
  perPack: "for {pack}",
  filters: {
    form: "Form", availability: "Availability", all: "All", sort: "Sort by", clear: "Clear search and filters",
    showing: "{shown} of {total} medicines", total: { one: "{n} medicine", other: "{n} medicines" },
    sorted: "Sorted by {column}, {direction}", asc: "lowest or A first", desc: "highest or Z first",
    sortOptions: { brand: "Brand, A to Z", generic: "Generic name, A to Z", "ptc.asc": "PTC, lowest first", "ptc.desc": "PTC, highest first", "mrp.asc": "MRP, lowest first", "mrp.desc": "MRP, highest first", "ptr.asc": "PTR, lowest first", "ptr.desc": "PTR, highest first" } as Record<string, string>,
  },
  detail: {
    close: "Close", open: "Details of {name}", perUnit: "PTC for one {unit}", rounded: "rounded to the nearest paisa",
    unclearPack: "The number of units in this pack is not clear, so a price for one unit is not shown.",
    belowMrp: "MRP minus PTC", sameAsMrp: "PTC and MRP are the same.", billCheck: "Check this medicine on a bill", list: "Price list of {date}",
  },
  scale: {
    label: "Three prices for {name}",
    ptr: "What the pharmacy pays to buy it", ptc: "What you pay here", mrp: "The maximum price printed on the pack",
    say: { ptr: "PTR is what the pharmacy pays to buy it.", ptc: "PTC is what you pay here.", mrp: "MRP is the maximum price printed on the pack." },
    showing: "Showing {name}. You pay {amount} for {pack}.", examples: "Examples", details: "Details and past prices",
  },
  time: {
    title: "Price over the weeks", slider: "Week of the price list", pricesOn: "Prices on {date}", loading: "Loading past prices…", failed: "Past prices did not load.",
    lower: "PTC was {amount} lower on {date}.", higher: "PTC was {amount} higher on {date}.", same: "PTC was the same on {date}.", only: "PTC was {amount} on {date}.",
    latest: "This is the latest list. Move the slider to see earlier weeks.", absent: "This medicine was not in the list of {date}.",
    missed: "No list", missedNote: "No list was published in the week of {date}, so no price is shown there.",
    chart: "PTR, PTC and MRP for each week, between {low} and {high}.",
    history: "What changed, week by week", historyHint: "Move the slider, or use the arrow keys, to go through the lists.", firstList: "This is the first list, so there is nothing to compare it with.",
    more: "and {n} more", all: "See every change in this list", changesCount: { one: "{n} change", other: "{n} changes" }, listOf: "List of {date}", nothing: "None",
  },
  global: {
    open: "Search", title: "Search medicines", placeholder: "Brand or generic name", close: "Close", hint: "Type a name to see its price.", keys: "Use the up and down keys to choose, Enter to open.",
  },
  belt: { pause: "Stop the moving pictures", play: "Start the moving pictures" },
  qr: { title: "Open this medicine on a phone", alt: "QR code for the prices of {name}" },
  bill: {
    listLabel: "Price list to compare with", listHint: "Choose the list that was in force on the bill’s date.",
    latest: "{date} (latest)", until: "{date}, for bills up to {end}",
    add: "Add a medicine from the bill", addButton: "Add", added: "{name} added",
    empty: "Nothing added yet. Search for the first medicine on the bill.",
    medicine: "Medicine", published: "Published PTC", quantity: "Quantity", unit: "Counted in", rate: "Rate on the bill (optional)", ratePer: "Rate on the bill for one {unit} (optional)",
    pack: "packs", onePack: "pack", sample: "Try a sample bill", sampleNote: "Sample bill with made-up rates", oneMore: "One more", oneLess: "One less", receipt: "Price check", notBill: "This is a price check, not a bill.", items: { one: "{n} item", other: "{n} items" }, rateShort: "bill rate",
    expected: "Expected", billed: "On your bill", difference: "Difference", total: "Total", remove: "Remove",
    packsOnly: "The number of units in this pack is not clear, so only whole packs can be counted.",
    badQuantity: "Enter a whole number from 1 to 9999.", badRate: "Enter an amount such as 12 or 12.50.", notInList: "This medicine is not in the chosen list, so it is not counted. Try another list, or ask the billing counter.",
    lineMore: "{amount} more than this list", lineLess: "{amount} less than this list", same: "Same as this list",
    expectedTotal: "Expected total by this list", compared: "Items with a bill rate: {n} of {total}", comparedExpected: "Expected for those items", billedTotal: "Your bill for those items",
    more: "Your bill shows {amount} more than this list. Reasons can include a different batch, pack or date. Ask the billing counter to explain.",
    less: "Your bill shows {amount} less than this list. Reasons can include a different batch, pack or date.",
    equal: "Your bill matches this list for the items you entered.",
    addRates: "Enter the rates from your bill to see the difference.",
    smallGap: "A difference of a few paise can come from rounding.",
    print: "Print this check", clear: "Clear all", printedFrom: "Compared with the price list of {date}",
    notCounted: { one: "{n} item is not counted. See the note beside it.", other: "{n} items are not counted. See the notes beside them." },
  },
  print: "Print",
};

export type UiText = typeof en;

const hi: UiText = {
  lang: "hi",
  rx: "डॉक्टर का पर्चा ज़रूरी",
  noRx: "डॉक्टर का पर्चा ज़रूरी नहीं",
  availability: { "in-stock": "उपलब्ध", "low-stock": "कम बची है", "out-of-stock": "अभी नहीं है" },
  forms: {
    tablet: "टैबलेट", capsule: "कैप्सूल", injection: "इंजेक्शन", "iv fluid": "ड्रिप (IV)", syrup: "सिरप", powder: "पाउडर", inhalation: "इनहेलर और नेबुलाइज़र",
    drops: "ड्रॉप्स", topical: "क्रीम, मरहम या जेल", solution: "घोल", surgical: "सर्जिकल सामान",
  },
  words: {
    tablet: "टैबलेट", capsule: "कैप्सूल", ampoule: "एम्प्यूल", vial: "वायल", bottle: "बोतल", bag: "बैग", tube: "ट्यूब", sachet: "पाउच", syringe: "सिरिंज",
    cartridge: "कार्ट्रिज", pen: "पेन", suppository: "सपोज़िटरी", inhaler: "इनहेलर", respule: "रेस्प्यूल", patch: "पैच", piece: "नग", pair: "जोड़ी", roll: "रोल",
    strip: "स्ट्रिप", kit: "किट", pack: "पैक", set: "सेट",
  },
  columns: {
    brand: "ब्रांड", generic: "दवा का असली (जेनेरिक) नाम", manufacturer: "कंपनी", pack: "पैक", ptr: "PTR", ptc: "PTC", mrp: "MRP",
    availability: "उपलब्धता", form: "प्रकार", strength: "मात्रा (स्ट्रेंथ)", rx: "पर्चा",
  },
  youPay: "आप देंगे",
  stale: "यह सूची {n} दिन पुरानी है। आज की कीमत काउंटर पर पूछ लें।",
  loading: "कीमतों की सूची खुल रही है…",
  loadError: "कीमतों की सूची नहीं खुली। इंटरनेट देखकर दोबारा कोशिश करें।",
  retry: "दोबारा कोशिश करें",
  searchLabel: "दवा का नाम",
  searchHint: "ब्रांड या जेनेरिक नाम, हिंदी या अंग्रेज़ी अक्षरों में",
  searchButton: "खोजें",
  noMatch: "“{q}” नाम की कोई दवा इस सूची में नहीं मिली। पत्ते या बिल पर लिखा नाम मिला लें, या काउंटर पर पूछें।",
  matches: { one: "{n} दवा मिली", other: "{n} दवाएँ मिलीं" },
  allMatches: "मिली हुई सभी {n} दवाएँ सूची में देखें",
  patientPays: "आप देंगे",
  perPack: "{pack} के लिए",
  filters: {
    form: "प्रकार", availability: "उपलब्धता", all: "सभी", sort: "क्रम", clear: "खोज और फ़िल्टर हटाएँ",
    showing: "{total} में से {shown} दवाएँ", total: { one: "{n} दवा", other: "{n} दवाएँ" },
    sorted: "{column} के क्रम में, {direction}", asc: "छोटे से बड़ा", desc: "बड़े से छोटा",
    sortOptions: { brand: "ब्रांड, A से Z", generic: "जेनेरिक नाम, A से Z", "ptc.asc": "PTC, कम से ज़्यादा", "ptc.desc": "PTC, ज़्यादा से कम", "mrp.asc": "MRP, कम से ज़्यादा", "mrp.desc": "MRP, ज़्यादा से कम", "ptr.asc": "PTR, कम से ज़्यादा", "ptr.desc": "PTR, ज़्यादा से कम" },
  },
  detail: {
    close: "बंद करें", open: "{name} की पूरी जानकारी", perUnit: "एक {unit} का PTC", rounded: "निकटतम पैसे तक",
    unclearPack: "इस पैक में कितने नग हैं, यह साफ़ नहीं है। इसलिए एक नग की कीमत नहीं दिखाई गई।",
    belowMrp: "MRP और PTC में अंतर", sameAsMrp: "PTC और MRP बराबर हैं।", billCheck: "इस दवा को बिल से मिलाएँ", list: "{date} की सूची",
  },
  scale: {
    label: "{name} की तीन कीमतें",
    ptr: "फ़ार्मेसी इसे इतने में ख़रीदती है", ptc: "आप यहाँ इतना देते हैं", mrp: "पैक पर छपी अधिकतम कीमत",
    say: { ptr: "PTR वह कीमत है जिस पर फ़ार्मेसी दवा ख़रीदती है।", ptc: "PTC वह कीमत है जो आप यहाँ देते हैं।", mrp: "MRP पैक पर छपी अधिकतम कीमत है।" },
    showing: "{name} की कीमत दिख रही है। {pack} के लिए आप {amount} देंगे।", examples: "उदाहरण", details: "पूरी जानकारी और पुरानी कीमतें",
  },
  time: {
    title: "हफ़्ते-दर-हफ़्ते कीमत", slider: "किस हफ़्ते की सूची", pricesOn: "{date} की कीमतें", loading: "पुरानी कीमतें खुल रही हैं…", failed: "पुरानी कीमतें नहीं खुलीं।",
    lower: "{date} को PTC सबसे नई सूची से {amount} कम था।", higher: "{date} को PTC सबसे नई सूची से {amount} ज़्यादा था।", same: "{date} को भी PTC यही था।", only: "{date} को PTC {amount} था।",
    latest: "यह सबसे नई सूची है। पुराने हफ़्ते देखने के लिए स्लाइडर खिसकाएँ।", absent: "यह दवा {date} की सूची में नहीं थी।",
    missed: "सूची नहीं", missedNote: "{date} वाले हफ़्ते में कोई सूची प्रकाशित नहीं हुई, इसलिए वहाँ कोई कीमत नहीं दिखाई गई है।",
    chart: "हर हफ़्ते का PTR, PTC और MRP, {low} से {high} के बीच।",
    history: "किस हफ़्ते क्या बदला", historyHint: "सूचियाँ देखने के लिए स्लाइडर खिसकाएँ या तीर वाले बटन दबाएँ।", firstList: "यह पहली सूची है, इसलिए मिलान के लिए इससे पुरानी कोई सूची नहीं है।",
    more: "और {n} दवाएँ", all: "इस सूची के सभी बदलाव देखें", changesCount: { one: "{n} बदलाव", other: "{n} बदलाव" }, listOf: "{date} की सूची", nothing: "कोई नहीं",
  },
  global: {
    open: "खोजें", title: "दवा खोजें", placeholder: "ब्रांड या जेनेरिक नाम", close: "बंद करें", hint: "कीमत देखने के लिए दवा का नाम लिखें।", keys: "ऊपर-नीचे वाले बटन से चुनें, Enter से खोलें।",
  },
  belt: { pause: "चलती तस्वीरें रोकें", play: "तस्वीरें चलाएँ" },
  qr: { title: "यह दवा फ़ोन पर खोलें", alt: "{name} की कीमतों का QR कोड" },
  bill: {
    listLabel: "किस सूची से मिलाना है", listHint: "वह सूची चुनें जो बिल की तारीख़ पर लागू थी।",
    latest: "{date} (सबसे नई)", until: "{date}, {end} तक के बिल के लिए",
    add: "बिल में लिखी दवा जोड़ें", addButton: "जोड़ें", added: "{name} जोड़ी गई",
    empty: "अभी कोई दवा नहीं जोड़ी गई। बिल की पहली दवा का नाम खोजें।",
    medicine: "दवा", published: "सूची में PTC", quantity: "कितनी", unit: "गिनती", rate: "बिल में लिखा रेट (चाहें तो)", ratePer: "बिल में एक {unit} का रेट (चाहें तो)",
    pack: "पैक", onePack: "पैक", sample: "नमूना बिल देखें", sampleNote: "नमूना बिल, रेट असली नहीं हैं", oneMore: "एक और", oneLess: "एक कम", receipt: "कीमत का मिलान", notBill: "यह कीमत का मिलान है, बिल नहीं।", items: { one: "{n} दवा", other: "{n} दवाएँ" }, rateShort: "बिल का रेट",
    expected: "सूची के हिसाब से", billed: "आपके बिल में", difference: "अंतर", total: "कुल", remove: "हटाएँ",
    packsOnly: "इस पैक में कितने नग हैं, यह साफ़ नहीं है। इसलिए केवल पूरे पैक गिने जा सकते हैं।",
    badQuantity: "1 से 9999 के बीच पूरी संख्या लिखें।", badRate: "रकम ऐसे लिखें: 12 या 12.50", notInList: "यह दवा चुनी हुई सूची में नहीं है, इसलिए जोड़ में शामिल नहीं है। दूसरी सूची चुनें या बिलिंग काउंटर पर पूछें।",
    lineMore: "इस सूची से {amount} ज़्यादा", lineLess: "इस सूची से {amount} कम", same: "इस सूची के बराबर",
    expectedTotal: "इस सूची के हिसाब से कुल", compared: "बिल का रेट लिखा है: {total} में से {n} दवाओं का", comparedExpected: "इन दवाओं का सूची के हिसाब से जोड़", billedTotal: "इन दवाओं का आपके बिल में जोड़",
    more: "आपके बिल में इस सूची से {amount} ज़्यादा हैं। अलग बैच, पैक या तारीख़ इसकी वजह हो सकती है। बिलिंग काउंटर से समझाने को कहें।",
    less: "आपके बिल में इस सूची से {amount} कम हैं। अलग बैच, पैक या तारीख़ इसकी वजह हो सकती है।",
    equal: "आपने जो दवाएँ लिखीं, उनका बिल इस सूची से मेल खाता है।",
    addRates: "अंतर देखने के लिए बिल में लिखे रेट भरें।",
    smallGap: "कुछ पैसों का अंतर राउंडिंग से भी हो सकता है।",
    print: "यह हिसाब प्रिंट करें", clear: "सब हटाएँ", printedFrom: "{date} की सूची से मिलान",
    notCounted: { one: "{n} दवा जोड़ में शामिल नहीं है। उसके साथ लिखी वजह देखें।", other: "{n} दवाएँ जोड़ में शामिल नहीं हैं। उनके साथ लिखी वजह देखें।" },
  },
  print: "प्रिंट करें",
};

export const ui: Record<Lang, UiText> = { en, hi };

/** "10 tablets" in Hindi is "10 टैबलेट". Unknown words stay as they are. */
export function packLabel(pack: string, t: UiText): string {
  return pack.replace(/[A-Za-z]+/g, (w) => {
    const k = w.toLowerCase();
    return t.words[k] ?? t.words[k.replace(/s$/, "")] ?? w;
  });
}
export const unitLabel = (unit: string, t: UiText) => t.words[unit] ?? unit;
export const formLabel = (form: string, t: UiText) => t.forms[form] ?? form;
