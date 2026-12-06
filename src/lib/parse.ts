import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { normalizePhone, type Item } from "./utils";

export type ParsedOrder = {
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  items: Item[];
  amount: number;
  address_issues: string[];
  engine: "ai" | "rules";
};

const CITIES = ["Islamabad","Rawalpindi","Lahore","Karachi","Peshawar","Quetta","Multan","Faisalabad","Sialkot","Gujranwala","Hyderabad","Abbottabad","Bahawalpur","Sargodha","Sukkur","Mardan","Gujrat","Jhelum","Sahiwal","Okara","Wah Cantt","Taxila","Murree","Mirpur","Muzaffarabad","Dera Ghazi Khan","Rahim Yar Khan","Sheikhupura","Kasur","Chakwal","Attock","Mansehra","Swat","Gilgit","Skardu"];
const CITY_ALIASES: Record<string, string> = { isb: "Islamabad", isl: "Islamabad", pindi: "Rawalpindi", rwp: "Rawalpindi", lhr: "Lahore", khi: "Karachi", pesh: "Peshawar", fsd: "Faisalabad" };

/** Rule-based fallback: always works, no API needed. */
export function parseWithRules(text: string): ParsedOrder {
  const t = text.replace(/\r/g, "");
  const phoneMatch = t.match(/(\+?92[\s-]?3\d{2}[\s-]?\d{7}|03\d{2}[\s-]?\d{7})/);
  const phone = phoneMatch ? normalizePhone(phoneMatch[0]) : "";
  let city = "";
  for (const c of CITIES) if (new RegExp(`\\b${c}\\b`, "i").test(t)) { city = c; break; }
  if (!city) for (const [a, c] of Object.entries(CITY_ALIASES)) if (new RegExp(`\\b${a}\\b`, "i").test(t)) { city = c; break; }
  const amountMatch = t.match(/(?:rs\.?|pkr|total|amount|price)\s*[:=]?\s*([\d,]{3,7})/i) || t.match(/([\d,]{3,7})\s*(?:rs|pkr|\/-)/i);
  const amount = amountMatch ? parseInt(amountMatch[1].replace(/,/g, ""), 10) : 0;
  const nameMatch = t.match(/(?:name|naam)\s*[:\-]\s*([A-Za-z][A-Za-z .]{1,40})/i);
  const addrMatch = t.match(/(?:address|addr|pata)\s*[:\-]\s*([^\n]+)/i) || t.match(/((?:house|h\.?\s?#|flat|plot|street|st\.?)\s*[^\n]+)/i);
  const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);
  const name = nameMatch?.[1]?.trim() || lines.find((l) => /^[A-Za-z][A-Za-z .]{2,30}$/.test(l) && !/salam|hi|hello|bhai/i.test(l)) || "";
  const address = (addrMatch?.[1] || "").replace(phoneMatch?.[0] || "", "").trim();
  const issues: string[] = [];
  if (!/\d/.test(address)) issues.push("No house or street number");
  if (!city) issues.push("City not mentioned");
  return { customer_name: name, phone, address, city, items: [], amount, address_issues: issues, engine: "rules" };
}

export async function parseOrderText(text: string): Promise<ParsedOrder> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return parseWithRules(text);
  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const res = await Promise.race([
      ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents: `You extract a cash-on-delivery order from a message a Pakistani online seller received on WhatsApp or Instagram. The message may mix English, Roman Urdu and Urdu.
Rules:
- phone: Pakistani mobile in the form 03XXXXXXXXX. Empty string if none.
- address: full street address as written, cleaned up (fix spacing/capitalisation), without the city if city is separate.
- city: the Pakistani city in standard English spelling (e.g. "isb" -> "Islamabad", "pindi" -> "Rawalpindi").
- items: each product with qty and unit price in PKR if stated (price 0 if unknown).
- amount: total order amount in PKR including delivery if stated; otherwise sum of items; 0 if unknown.
- address_issues: short plain-English problems a courier rider would face (missing house number, landmark-only address, missing sector/block, city missing). Empty array if the address is complete.
Message:
"""${text.slice(0, 3000)}"""`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              customer_name: { type: Type.STRING },
              phone: { type: Type.STRING },
              address: { type: Type.STRING },
              city: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { name: { type: Type.STRING }, qty: { type: Type.INTEGER }, price: { type: Type.INTEGER } },
                  required: ["name", "qty"],
                },
              },
              amount: { type: Type.INTEGER },
              address_issues: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["customer_name", "phone", "address", "city", "items", "amount", "address_issues"],
          },
        },
      }),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 12000)),
    ]);
    const j = JSON.parse(res.text || "{}");
    return {
      customer_name: String(j.customer_name || ""),
      phone: normalizePhone(String(j.phone || "")),
      address: String(j.address || ""),
      city: String(j.city || ""),
      items: Array.isArray(j.items) ? j.items.map((i: Item) => ({ name: String(i.name), qty: Number(i.qty) || 1, price: Number(i.price) || 0 })) : [],
      amount: Number(j.amount) || 0,
      address_issues: Array.isArray(j.address_issues) ? j.address_issues.map(String) : [],
      engine: "ai",
    };
  } catch (e) {
    console.error("AI parse failed, using rules", e);
    return parseWithRules(text);
  }
}
