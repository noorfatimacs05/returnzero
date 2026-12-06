# ReturnZero — Judges ke saamne demo aur explanation (A to Z)

## 0. Ek line ka pitch (sab se pehle yehi bolna hai)

> "ReturnZero Pakistan ke cash-on-delivery online sellers ke liye hai. Har order ship hone se **pehle** buyer se confirm karwata hai, AI se WhatsApp message ko order mein badalta hai, aur ek **shared risk network** se batata hai ke yeh number pehle kitne parcel refuse kar chuka hai. Result: refused parcels kam, aur seller ka paisa bachta hai."

---

## 1. Judges ne brief mein kya bola tha, aur hum ne kaise cover kiya

| Judges ki demand (brief) | ReturnZero mein kahan hai |
|---|---|
| **Real problem, clear customer** | Customer: Instagram/Facebook/WhatsApp/Shopify pe COD bechne wale chhote sellers. Problem: parcel door pe refuse hota hai, courier dono taraf ka kiraya leta hai (~Rs 250–500 per parcel) aur stock kai din phansa rehta hai. |
| **Kal se koi khareed sake (clear pricing)** | Starter **Free** (50 orders/month), Pro **Rs 2,999/month**, Pay-as-you-go **Rs 10 per confirmed order**. Landing page pe pricing section hai. |
| **AI / automation jahan sach mein help kare** | (1) AI WhatsApp/Roman Urdu message se order banata hai, (2) AI address ki ghaltiyan batata hai, (3) har order pe automatic risk score (database trigger), (4) jawab na aaye to order khud expire hota hai, (5) Shopify/WooCommerce orders webhook se khud aate hain. |
| **Complete system: logins, data, actions, results** | Logins (email + Google + forgot password), 4 roles (owner, staff, admin, aur bina-login customer/rider), real Postgres DB, actions jo status badalte hain (confirm, dispatch, deliver, refuse), results = dashboard pe **"Saved from returns: Rs ___"**. |
| **Inventory tracker nahi** | Hum stock count nahi karte. Hum *order ka risk* aur *buyer ki confirmation* handle karte hain. |
| **Basic chatbot nahi** | AI koi chat nahi karta. Woh workflow ke andar chhupa hua kaam karta hai (message → structured order). |
| **Static pages / tutorial nahi** | Har page live data se chalta hai, 3 alag apps hain (seller dashboard, customer confirm page, rider scan page) + webhook API. |
| **Simple CRUD nahi** | Order ki **state machine** hai, cross-seller **risk network** hai, secret-token public flows hain, triggers aur automation hai. |
| **Aaj scratch se banaya** | Sab kuch event ke 4 ghante mein. |
| **End to end kaam kare + deploy** | Vercel pe live deployed, Supabase cloud DB. Demo isi live URL se karna hai. |

---

## 2. "Think like a founder" — 4 sawal, ek ek line (yaad kar lein)

1. **Who (customer kaun hai)?** Pakistan ke chhote online sellers jo cash on delivery pe parcel bhejte hain: Instagram/WhatsApp boutiques, chhoti Shopify stores.
2. **What (dard kya hai)?** Bahut se COD parcels door pe refuse ho jate hain ya fake orders hote hain; seller dono taraf ka courier kharcha bharta hai aur stock dino tak phansa rehta hai. Aaj woh ya to har customer ko haath se phone karte hain ya andha ship karte hain.
3. **Why pay (paisa kyun dega)?** Ek bacha hua parcel ≈ Rs 450. Pro plan Rs 2,999 hai, yani **mahine mein sirf 7 refusals bachane se plan free ho jata hai**.
4. **How better (behtar kaise)?** Phone call ki jagah ek link/QR se confirmation (automatic, record ke saath), aur ek **shared network** jo kisi akele seller ke paas kabhi nahi ho sakta: agar ek number ne doosri dukaan ka parcel refuse kiya tha, to aap ko pehle se pata chal jata hai.

> **Moat / unique point:** jitne zyada sellers judte hain, network utna smart hota hai (network effect). Yeh copy karna mushkil hai.

---

## 3. Problem ki kahani (30–40 second, emotional + numbers)

> "Hira Islamabad mein Instagram pe kapre bechti hai. Ek din 20 orders aate hain, sab cash on delivery. Un mein se kuch log parcel door pe le lete hi nahi. Har refused parcel pe Hira courier ko jaane ka bhi deti hai aur wapas aane ka bhi, takreeban Rs 450, aur uska suit 5–7 din courier ke paas phansa rehta hai. Aaj woh har customer ko khud phone karti hai, jo ghanton ka kaam hai. Hum ne yeh phone call khatam kar di."

⚠️ Sirf woh numbers bolein jo hamare apne hain (Rs 250–500 return cost, Rs 450 average jo hum ne assume kiya). Agar judge "refusal rate kitna hai Pakistan mein?" poochein aur pakki figure pata na ho, to kahein: *"Sellers se baat karke humein yeh sab se bara masla laga; exact national figure hum pilot mein measure karenge, aur dashboard pe har seller ka apna refusal rate live dikhta hai."*

---

## 4. Solution: 4 steps (landing page pe bhi yehi "How it works" hai)

1. **Order aata hai** — WhatsApp message paste karo (AI order banata hai), ya Shopify/WooCommerce se khud aata hai (webhook), ya manual form.
2. **Risk score lagta hai** — har order pe 0–100 score + saaf wajahen ("Refused 3 parcels across 2 sellers", "Address has no house number").
3. **Buyer confirm karta hai** — WhatsApp pe link ya QR. Buyer bina login ke "Yes confirm", "Change address", ya "Cancel" dabata hai. Seller ka dashboard **live** update hota hai.
4. **Sirf confirmed orders ship hote hain** — Dispatch list mein sirf confirmed orders, label pe QR; rider scan karke "Delivered" ya "Refused" mark karta hai, aur yeh result network mein wapas jata hai.

---

## 5. Live demo script (golden path, ~5–6 minute)

**Test accounts** (password sab ka `Demo@12345`):
- `hira@returnzero.demo` — owner, "Hira's Closet" (Islamabad, kapre)
- `ali@returnzero.demo` — staff, isi store ka (kam permissions)
- `zain@returnzero.demo` — doosri store "Kicks Lahore" (shoes)
- `admin@returnzero.demo` — platform admin

**Demo se pehle ready rakhein:** live URL browser mein, Hira logged in ek tab mein, admin doosri tab/incognito mein, phone charged + internet, neeche wale 2 messages copy kiye hue.

### Step 1 — Landing page (30 sec)
Problem section dikhayein ("Every refused parcel costs you twice"), pricing dikhayein. Kahein: *"Yeh ek product hai jo kal se bik sakta hai."*

### Step 2 — Dashboard (45 sec) · login: hira
- **"Saved from returns Rs ___"** card: *"Yeh woh parcels hain jo hum ne ship hone se pehle rok liye × Rs 380 return cost (seller settings mein khud set karta hai)."*
- Confirmation rate, Refusal rate, Awaiting reply.
- **"Needs your eyes"**: Kamran Shah **High risk**. Reason padh ke sunayein: *"Refused 3 parcels at the door, across 2 sellers on the ReturnZero network."* — *"Yeh info Hira ke paas akele kabhi nahi hoti. Yeh network effect hai."*

### Step 3 — AI order entry (1 min) · "Paste an order"
Yeh Roman Urdu message paste karein:
```
Assalam o alaikum, mujhe 2 black kurta medium chahiye.
Naam Kamran Shah, opposite petrol pump GT Road pesh.
0345 9876543. Total 5800 COD
```
- Kahein: *"AI ne Roman Urdu se naam, phone, city ('pesh' → Peshawar), items, amount nikaal liya, aur bata diya ke address mein house number nahi hai, rider ko masla hoga."*
- Save → order page pe **High risk** score aur wajahen.

Phir yeh achha customer paste karein (contrast ke liye):
```
Hi, 1 maroon dupatta bhej dein. Ali Raza,
House 12 Street 4 G-11/2 isb, 0312 4567890. Rs 1850
```
→ **Low risk**: *"Is number ne pehle parcels accept kiye hain (doosri store, Kicks Lahore se) — good history, score kam."*

### Step 4 — WOW moment: judge khud confirm kare (1 min)
- Order page pe **QR code** screen pe dikhayein. Judge se kahein: *"Sir/Ma'am, apne phone se scan karein."*
- Judge ke phone pe "Please confirm your order" page khulega (koi login nahi). Woh **"Yes, confirm my order"** dabayein (ya "Change address").
- 4 second ke andar laptop pe **toast notification** aata hai: "Buyer replied just now", aur status **Confirmed** ho jata hai.
- Real life mein yeh link **WhatsApp button** se ek click mein buyer ko jata hai (wa.me link, message pehle se likha hua).

### Step 5 — Dispatch + label + rider (45 sec)
- **Dispatch** page: *"Sirf buyer-confirmed orders yahan aate hain; unconfirmed khud hold ho jate hain."* Select → "Hand to courier".
- **Print label**: label pe doosra QR (delivery QR) aur cash amount.
- Label QR phone se scan karein → rider page → **Delivered** ya **Refused**. *"Refused dabaya to yeh number agli baar har seller ke liye high risk hoga."*

### Step 6 — Automation: Shopify store connect (45 sec)
- **Connect store** page → "Open demo shop". Yeh ek nakli Shopify shop hai jo **asli Shopify-format webhook** bhejti hai.
- Order place karein → Hira ke Orders mein khud aa jata hai, already risk-scored, confirm link ready. *"Seller ko kuch type nahi karna para."*

### Step 7 — Roles aur Admin (30 sec)
- **Team** page: owner aur staff. *"Staff (Ali) orders add/dispatch kar sakta hai, lekin settings, delete, team change nahi."*
- **Admin** login: platform-wide stats aur "Numbers flagged by the network". *"Yeh hamara platform view hai, poore network ki sehat."*

### Step 8 — Close (15 sec)
> "Customer clear hai, dard ka paisa hai, product kal se bik sakta hai, AI workflow ke andar hai, aur system live deployed hai. Shukriya."

---

## 6. Technical explanation (jab judge "tech stack batao" kahe)

### Stack
- **Frontend + Backend:** **Next.js 16 (App Router)**, **React 19**, **TypeScript**. Server Components data fetch karte hain, **Server Actions** mutations karte hain (alag REST API likhne ki zaroorat nahi).
- **Styling:** **Tailwind CSS v4**, dark/light theme, mobile responsive (customer aur rider pages phone ke liye bane hain).
- **Database + Auth:** **Supabase** = managed **PostgreSQL** + Supabase Auth.
- **AI:** **Google Gemini** (`gemini-3.5-flash-lite`) via `@google/genai` SDK, **structured JSON output** ke saath.
- **Deploy:** **Vercel** (frontend + serverless functions), DB Supabase cloud pe.
- **Libraries:** `zod` (validation), `qrcode` (QR images server pe), `sonner` (toasts), Phosphor icons.

### Architecture (zubaani bolne ke liye)
```
WhatsApp msg ─┐
Shopify/Woo  ─┼─► Next.js (Vercel) ─► Supabase Postgres ◄─ triggers: risk score, event log
Manual form  ─┘        │                   ▲
                       │ Gemini AI         │ security-definer RPCs (token-based)
                       ▼                   │
             Seller dashboard      Customer page /c/[token]   Rider page /d/[token]
```

### Database design (5 main tables)
- `profiles` — user ka naam, avatar, `is_admin`.
- `stores` — seller ka business; `webhook_key` (secret), `confirm_window_hours` (default 12), `return_cost` (default Rs 350).
- `store_members` — kaun kis store mein hai, role `owner` / `staff` (**multi-tenant**: ek user, ek store, multiple staff).
- `orders` — customer, phone, address, `items` (JSONB), amount, `source` (manual/whatsapp/shopify/woocommerce/api), `status`, `risk_score`, `risk_level`, `risk_reasons[]`, `confirm_token`, `delivery_token`, `expires_at`. Order code `RZ-1001` ek sequence se.
- `order_events` — har cheez ka **audit trail / timeline**: kis ne (seller, customer, rider, system) kya kiya, kab.

### Order state machine
```
pending ──(buyer confirm / seller call)──► confirmed ──► dispatched ──► delivered
   │                                          │                    └──► refused
   ├──(buyer cancel / seller cancel)──► cancelled
   └──(window khatam, jawab nahi)──► expired  (re-open ho sakta hai)
```
Code mein `TRANSITIONS` table hai: har action sirf allowed status se hi ho sakta hai (e.g. "dispatch" sirf "confirmed" se). Ghalat transition pe error.

### Risk score — kaise calculate hota hai (PostgreSQL **BEFORE INSERT trigger** `score_order`)
Har naya order, chahe kahin se bhi aaye (form, AI, webhook, seed), automatically score hota hai:
- Base **15**
- Is phone ne pehle **refuse** kiya: **+25 har baar** (max +50) — sab sellers ka data dekh ke
- Pehle **cancel/expire** kiya: +10 har baar (max +20)
- Pehle **deliver** hua: **−10 har baar** (max −30) — achhi history inaam hai
- Network pe **pehla order**: +10
- Phone valid Pakistani mobile nahi: +20
- Address mein **house/street number nahi** ya bohat chhota: +15
- Amount ≥ Rs 30,000: +25; ≥ Rs 15,000: +12
- 0–100 mein clamp. **≥60 High, ≥35 Medium, warna Low.** Har point ki wajah plain English mein save hoti hai (explainable).

> Judge ko kahein: *"Yeh black-box nahi hai. Har score ki wajah likhi hoti hai, seller ko pata hota hai kyun."*

### AI order parsing (`src/lib/parse.ts`)
- Gemini ko prompt + **response schema** dete hain (customer_name, phone, address, city, items[], amount, address_issues[]). Is liye output hamesha valid JSON hota hai.
- Roman Urdu/English/Urdu mix samajhta hai, "isb" → Islamabad, "pindi" → Rawalpindi.
- **12 second timeout**, aur agar AI fail ho ya key na ho to **rule-based fallback** (regex) chalta hai: phone, city, amount, naam nikaal leta hai. **Demo kabhi nahi tootega.**
- AI sirf form bharta hai; seller save se pehle check kar sakta hai (**human-in-the-loop**).

### Security (judges is pe zaroor impress hote hain)
- **Row Level Security (RLS)** har table pe: ek seller doosre seller ka order kabhi nahi dekh sakta, database level pe hi blocked hai (sirf frontend pe nahi).
- Owner vs staff: delete, settings, team sirf owner; policies `is_owner()` / `is_member()` functions se.
- **Customer aur rider ko login nahi chahiye**: har order ke paas 2 random **UUID tokens** (`confirm_token`, `delivery_token`). Link hi chaabi hai, guess karna practically impossible. Yeh pages **security-definer RPC functions** se sirf zaroori fields dekhte hain.
- **Privacy:** network sirf **counts** share karta hai ("3 refusals, 2 sellers"), doosre seller ka customer naam/order kabhi nahi.
- **Webhook** URL mein 32-character secret key; owner usay **rotate** kar sakta hai.
- `proxy.ts` (Next.js 16 mein middleware ka naya naam): `/app` routes bina login ke `/login` pe redirect.

### Automation details
- **Auto-expire:** jawab confirm window (default 12 ghante) mein na aaye to order `expired` → "Held, not shipped". (`expire_stale_orders()` dashboard load pe chalta hai; production mein yeh **cron job** banega.)
- **Event logging trigger:** har naya order khud timeline mein log hota hai (source ke saath).
- **Webhook ingest** (`/api/hooks/[key]`): Shopify (`X-Shopify-Topic`), WooCommerce (`X-WC-Webhook-Topic`) aur generic JSON — teeno format khud pehchaan ke normalize karta hai.
- **Live updates:** dashboard har **4 second** apne server se naye events poll karta hai aur toast dikhata hai. Hum ne websocket ki jagah polling is liye chuni ke university/office networks aksar third-party websockets block karte hain; Supabase Realtime publication bhi DB mein enabled hai.

### Auth
- Email + password signup, **Google sign-in (OAuth)**, forgot/reset password, email verification.
- Agar email server limit pe ho, fallback: account phir bhi ban jata hai (sirf sahi password ke saath confirm) — taake demo mein signup kabhi na atke.

---

## 7. Business model aur growth (judge: "paisa kaise kamaoge?")
- **Starter Free:** 50 orders/month — sellers ko bina risk try karwana (land).
- **Pro Rs 2,999/month:** unlimited orders, 5 staff, Shopify/WooCommerce, reports, labels.
- **Pay as you go Rs 10/order:** sirf confirmed orders pe — Eid/sale season wale sellers ke liye.
- **ROI line:** *"Pro 7 bache hue parcels se khud ko pay kar deta hai."*
- **Go-to-market:** Instagram/Facebook seller groups, courier companies ke saath partnership, Shopify app store.
- **Aage (roadmap):** WhatsApp Business API se link khud bhejna, courier API (TCS/Leopards/PostEx jaise) se automatic booking + tracking, SMS fallback, Urdu UI, ML-based risk model jab data barh jaye.

---

## 8. Judges ke mumkin sawal + jawab

**Q: Yeh sirf ek CRUD app nahi?**
A: Nahi. CRUD sirf data save karta hai. Hamare paas state machine, cross-seller risk network, database triggers jo khud score karte hain, token-based public flows (customer, rider), webhooks aur auto-expiry hai. Aur result paise mein measure hota hai.

**Q: AI ka asal faida kya hai? Chatbot to nahi?**
A: Sellers ko orders WhatsApp pe messy Roman Urdu mein aate hain. AI 2 second mein usay saaf structured order bana deta hai aur address ki kami pakarta hai. Koi chat nahi, AI workflow ke andar hai. AI fail ho to rule-based fallback.

**Q: Risk score AI se hai?**
A: Nahi, jaan boojh ke **rule-based aur explainable** hai, kyunke seller ko wajah chahiye aur shuru mein data kam hai. Jab network pe hazaron orders honge to isay ML model se upgrade karenge.

**Q: Fake customer naya SIM le le to?**
A: Phir bhi "First order on the network" + address quality + order value se score barhta hai, aur confirmation link to har order pe jata hi hai. Network har refusal ke saath seekhta hai.

**Q: Privacy? Ek seller doosre ka data dekh sakta hai?**
A: Nahi. RLS database level pe block karta hai. Network sirf aggregated counts share karta hai, naam ya order details kabhi nahi.

**Q: Customer link kyun kholega?**
A: Woh pehle hi WhatsApp pe seller se baat kar raha hota hai; link usi chat mein jata hai, ek tap ka kaam hai, aur woh address bhi theek kar sakta hai. Jo kabhi confirm na kare, woh order khud expire ho jata hai — aur yeh khud ek signal hai ke parcel shayad refuse hota.

**Q: Courier companies khud confirmation call nahi karti?**
A: Kuch karti hain, lekin unka data sirf unke apne parcels ka hota hai. Hamara network **sab sellers aur sab couriers ke across** hai, aur seller ship karne se **pehle** faisla karta hai, kiraya dene se pehle.

**Q: Scale kaise karega?**
A: Next.js serverless on Vercel (auto-scale), Postgres pe indexes (`store_id, created_at`, `phone`), stateless server actions. Phone pe index ki wajah se risk lookup fast hai.

**Q: Real-time kaise hai?**
A: Har 4 second server-side poll, sirf naye events (`created_at > since`). Websocket bhi possible hai (Supabase Realtime enabled), polling reliability ke liye chuni.

**Q: Kya yeh sach mein deployed hai?**
A: Ji, Vercel pe live; judge ne abhi apne phone se jo confirm kiya, woh live server pe hi gaya.

**Q: Sab aaj banaya?**
A: Ji, 9 se 1 ke darmiyan scratch se.

---

## 9. Demo tips aur backup plan
- **Ek hi golden path** practice karein, 2–3 baar time karke. 6 minute se upar na jaye.
- Pehle problem, phir product. Har feature ke baad ek line: *"Is se seller ka ___ bachta hai."*
- Technical terms bolein lekin har term ke saath simple matlab: *"RLS, yani database khud rokta hai."*
- Agar internet slow ho aur QR scan kaam na kare: order page se confirm link khud doosri tab mein kholein aur confirm karein.
- Agar AI slow ho: rule-based fallback khud chal jayega; kahein *"AI ke bina bhi system chalta hai, yeh humari reliability design hai."*
- Screenshots `docs/screens/` mein backup ke liye hain.
- Judge ki baat kaatein nahi; jawab na pata ho to: *"Yeh achha point hai, pilot mein hum yeh measure karenge."*
