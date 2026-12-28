import { parseHospitalConfig } from "../src/lib/hospital-schema";

/**
 * Everything about the hospital lives here. For a real hospital, replace every
 * value, then set isDemo to false. The build stops if a required field is missing.
 */
export const hospital = parseHospitalConfig({
  isDemo: true,

  // The QR codes and canonical links use this. Set SITE_URL when you deploy.
  siteUrl: process.env.SITE_URL ?? "https://betwa-hospital-pharmacy.example",

  hospitalName: { en: "Betwa Multispeciality Hospital", hi: "बेतवा मल्टीस्पेशलिटी हॉस्पिटल" },
  pharmacyName: { en: "Betwa Hospital Pharmacy", hi: "बेतवा हॉस्पिटल फ़ार्मेसी" },
  licenceHolder: { en: "Betwa Healthcare Trust (sample)", hi: "बेतवा हेल्थकेयर ट्रस्ट (नमूना)" },
  licences: [
    { form: "20", number: "DEMO-20-0003", validTill: "2030-03-31" },
    { form: "21", number: "DEMO-21-0003", validTill: "2030-03-31" },
  ],

  address: {
    street: { en: "Kanpur Road", hi: "कानपुर रोड" },
    city: { en: "Jhansi", hi: "झाँसी" },
    state: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    postalCode: "284001",
  },
  floor: { en: "Ground floor, Block A", hi: "भूतल, ब्लॉक A" },
  directions: [
    { en: "Enter by the main gate on Kanpur Road and walk straight to the reception.", hi: "कानपुर रोड वाले मुख्य गेट से अंदर आएँ और सीधे रिसेप्शन तक जाएँ।" },
    { en: "Turn left at the reception and follow the corridor past the lifts.", hi: "रिसेप्शन से बाएँ मुड़ें और लिफ़्ट के आगे गलियारे में चलते रहें।" },
    { en: "The pharmacy counter is the last door on the right, opposite the billing counter.", hi: "दाईं ओर आख़िरी दरवाज़ा फ़ार्मेसी का है, बिलिंग काउंटर के ठीक सामने।" },
  ],
  phone: "910000000000",
  hours: { en: "Open 24 hours, every day", hi: "चौबीसों घंटे, सातों दिन खुली" },
  openingHoursSpec: "Mo-Su 00:00-24:00",

  pharmacists: [
    {
      name: { en: "Aarohi Sample", hi: "आरोही सैंपल" },
      registrationNumber: "DEMO-REG-0003",
      council: { en: "Uttar Pradesh Pharmacy Council", hi: "उत्तर प्रदेश फ़ार्मेसी काउंसिल" },
      qualification: "B.Pharm",
      shift: { en: "8 am to 8 pm", hi: "सुबह 8 से रात 8 बजे" },
      dutyHours: { from: "08:00", to: "20:00" },
      photo: null,
      photoConsent: false,
    },
    {
      name: { en: "Devansh Sample", hi: "देवांश सैंपल" },
      registrationNumber: "DEMO-REG-0004",
      council: { en: "Uttar Pradesh Pharmacy Council", hi: "उत्तर प्रदेश फ़ार्मेसी काउंसिल" },
      qualification: "D.Pharm",
      shift: { en: "8 pm to 8 am", hi: "रात 8 से सुबह 8 बजे" },
      dutyHours: { from: "20:00", to: "08:00" },
      photo: null,
      photoConsent: false,
    },
  ],

  grievance: {
    name: { en: "Billing Help Desk", hi: "बिलिंग सहायता डेस्क" },
    phone: "910000000000",
    email: "billing@betwa-hospital.example",
  },

  priceBasis: {
    en: "PTR, PTC and MRP are all for one full pack, as described in the pack column, and all include GST.",
    hi: "PTR, PTC और MRP तीनों एक पूरे पैक के हैं, जैसा पैक वाले कॉलम में लिखा है, और तीनों में GST शामिल है।",
  },
});
