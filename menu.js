/* ================= EDIT THE MENU HERE =================
   This one file feeds the English menu, the Arabic menu and the landing page.
   Source of prices: Google Sheet "Amins_Chicken_Menu" (Drive > Amin's).
   Each dish: en, ar = names. price = Lebanese pounds.
   A dish with sizes uses prices: [["M", 450000], ["L", 600000]] instead (size labels are in SIZES).
   Optional: descEn, descAr = what's in it. unit = "1 kg". veg: true.
   no = ingredients the customer can take out. extra = ingredients they can add ("all" = the whole list).
   Both use the names in OPTIONS below. choose = flavours, the customer picks one. */
const RATE = 89500;               // Lebanese pounds per 1 US dollar. Every $ price follows this.
const WHATSAPP = "96181742086";   // orders go here

/* Google Maps key for the location pin. While it is "", the map uses OpenStreetMap.
   Everyone can see this key, so in Google Cloud limit it to this website and to "Maps JavaScript API". */
const GOOGLE_MAPS_KEY = "";

/* Links on the landing page. Leave "" and the button is hidden on the live site. */
const SOCIAL = {
  Instagram: "https://www.instagram.com/amins_chicken/",
  TikTok: "https://www.tiktok.com/@amins.lb",
  Facebook: "https://www.facebook.com/share/1Ffh8fUKkU/"
};

/* Where sign-ups are saved: the web address of the Google Apps Script (see signup/Code.gs).
   While it is "", the sign-up button sends the details to WHATSAPP instead. */
const SIGNUP_URL = "https://script.google.com/macros/s/AKfycbzuIMXhZfP7DB7hL1gYbPAQegW3YJHaOHFez2Iwp-ZiIKYuuxjRXLUkuVxMIg7oJxY/exec";

/* What can be removed or added. plus = price of the extra in Lebanese pounds;
   null = no price set, so the customer is told you'll confirm it. */
const OPTIONS = {
  toum: { en: "Toum", ar: "ثوم", plus: null },
  pickles: { en: "Pickles", ar: "كبيس", plus: null },
  fries: { en: "Fries", ar: "بطاطا", plus: null },
  hummus: { en: "Hummus", ar: "حمص", plus: 100000 },
  coleslaw: { en: "Coleslaw", ar: "كولسلو", plus: null },
  tomatoes: { en: "Tomatoes", ar: "بندورة", plus: null },
  onions: { en: "Onions", ar: "بصل", plus: null },
  parsley: { en: "Parsley", ar: "بقدونس", plus: null },
  tarator: { en: "Tarator", ar: "طراطور", plus: null },
  ketchup: { en: "Ketchup", ar: "كاتشب", plus: null },
  mayo: { en: "Mayo", ar: "مايونيز", plus: null },
  mustard: { en: "Mustard", ar: "خردل", plus: null },
  burger: { en: "Burger sauce", ar: "صلصة برغر", plus: null },
  lemon: { en: "Lemon juice", ar: "عصير حامض", plus: null },
  debes: { en: "Debes remen", ar: "دبس رمان", plus: null }
};
const MENU = [
  { id: "rotisserie", en: "Rotisserie", ar: "فروج مشوي", items: [
    { en: "Farrouj Amin", extra: "toum pickles", no: "toum pickles", ar: "فروج مشوي (عالسيخ)", prices: [["whole", 1100000], ["half", 600000]], descEn: "Served with toum and pickles", descAr: "يُقدَّم مع الثوم والكبيس" }
  ] },
  { id: "barbecue", en: "Barbecue", ar: "على الفحم", items: [
    { en: "Farrouj Al-Fahem", extra: "toum pickles", no: "toum pickles", ar: "فروج كامل على الفحم", unit: "whole", price: 1350000, descEn: "Grilled with our secret spice mix, served with toum and pickles", descAr: "مشوي مع خلطة البهارات السرية، يُقدَّم مع الثوم والكبيس" },
    { en: "BBQ Wings", ar: "جوانح دجاج على الفحم", unit: "1 kg", price: 1200000 },
    { en: "BBQ Boneless Thighs", ar: "فخاذ دجاج مسحّب على الفحم", unit: "1 kg", price: 1650000 },
    { en: "BBQ Chicken Thighs", ar: "فخاذ دجاج على الفحم", price: 800000 }
  ] },
  { id: "broasted", en: "Broasted", ar: "بروستد", items: [
    { en: "Whole Broasted Chicken", extra: "toum pickles", no: "toum pickles", ar: "فروج بروستد كامل", unit: "whole", price: 1350000, descEn: "Breaded fried chicken and wedges, with toum and pickles", descAr: "دجاج مقلي مقرمش مع بطاطا ودجز، ثوم وكبيس" },
    { en: "Broasted Wings", ar: "جوانح دجاج بروستد", unit: "1 kg", price: 1000000 },
    { en: "Broasted Drumsticks", ar: "دبابيس دجاج بروستد", unit: "1 kg", price: 1600000 }
  ] },
  { id: "platters", en: "Platters", ar: "الصحون", extra: "all", items: [
    { en: "The Family Grill", ar: "صحن مشاوي مشكلة (وجبة العائلة)", unit: "1 kg", price: 3900000 },
    { en: "Chicken Shawarma Platter", no: "pickles toum fries", ar: "صحن شاورما دجاج", price: 1200000, descEn: "Pickles, toum and fries", descAr: "كبيس، ثوم وبطاطا" },
    { en: "Beef Shawarma Platter", no: "parsley pickles onions tomatoes tarator fries", ar: "صحن شاورما لحمة", price: 1400000, descEn: "Parsley, pickles, onions, tomatoes, taratour and fries", descAr: "بقدونس، كبيس، بصل، بندورة، طرطور وبطاطا" },
    { en: "Taouk Platter", no: "coleslaw pickles toum fries", ar: "صحن طاووق", price: 1200000, descEn: "Marinated chicken breast, coleslaw, pickles, toum and fries", descAr: "صدر دجاج متبّل، كول سلو، كبيس، ثوم وبطاطا" },
    { en: "Kafta Platter", ar: "صحن كفتة", price: 1200000 },
    { en: "Chicken Sawda Platter", no: "coleslaw pickles toum fries", ar: "صحن سودة دجاج", price: 1000000, descEn: "Chicken liver, coleslaw, pickles, toum and fries", descAr: "سودة دجاج، كول سلو، كبيس، ثوم وبطاطا" }
  ] },
  { id: "sandwiches", en: "Sandwiches", ar: "سندويشات", extra: "all", kind: ["sandwich", "ساندويش"], items: [
    { en: "Chicken Shawarma", no: "pickles toum fries", ar: "شاورما دجاج", prices: [["M", 450000], ["L", 600000]] },
    { en: "Beef Shawarma", no: "parsley pickles onions tomatoes tarator", ar: "شاورما لحمة", prices: [["M", 500000], ["L", 700000]] },
    { en: "Taouk", no: "coleslaw pickles toum fries", ar: "طاووق", prices: [["M", 450000], ["L", 550000]], descEn: "Marinated chicken", descAr: "دجاج متبّل" },
    { en: "Farrouj in a Sandwich", no: "fries pickles toum", ar: "فروج مشوي", prices: [["M", 350000], ["L", 450000]], descEn: "Rotisserie chicken, fries, pickles and toum. Lettuce on request.", descAr: "دجاج على السيخ، بطاطا، كبيس وثوم. خس عند الطلب." },
    { en: "Chicken BBQ", no: "fries pickles toum", ar: "دجاج مشوي على الفحم", prices: [["M", 450000], ["L", 550000]], descEn: "Fries, pickles and toum", descAr: "بطاطا، كبيس وثوم" },
    { en: "Chicken Sawda", no: "coleslaw pickles toum fries", ar: "سودة دجاج", prices: [["M", 450000], ["L", 550000]], descEn: "Chicken liver", descAr: "" },
    { en: "Crispy Chicken", no: "coleslaw ketchup fries pickles", ar: "كرسبي دجاج", price: 600000, descEn: "Crispy tenders, coleslaw, ketchup, fries and pickles", descAr: "قطع دجاج مقرمشة، كول سلو، كاتشب، بطاطا وكبيس" },
    { en: "Fajita", no: "mayo onions", ar: "فاهيتا", price: 600000, descEn: "Chicken, mayonnaise, mushrooms, onions, bell peppers, spices and cheese", descAr: "دجاج، مايونيز، فطر، بصل، فليفلة حلوة، بهارات وجبنة" },
    { en: "Kafta", no: "hummus tomatoes pickles parsley onions", ar: "كفتة", price: 600000, descEn: "Grilled ground beef, hummus, tomatoes, pickles, parsley and onions", descAr: "كفتة مشوية، حمص، بندورة، كبيس، بقدونس وبصل" },
    { en: "Makanek", no: "tomatoes pickles lemon fries", ar: "مقانق", price: 600000, descEn: "Mediterranean sausages, tomato, pickles, lemon and fries", descAr: "مقانق، بندورة، كبيس، حامض وبطاطا" },
    { en: "Lebanese Burger", no: "tomatoes pickles coleslaw onions fries burger", ar: "برغر لحمة (لبناني)", price: 600000, descEn: "Beef patty, tomatoes, pickles, coleslaw, onions, fries and sauce", descAr: "قرص لحمة، بندورة، كبيس، كول سلو، بصل، بطاطا وصلصة" },
    { en: "Chicken Burger", no: "fries pickles mayo toum", ar: "برغر دجاج", price: 500000, descEn: "Chicken patty, fries, lettuce, pickles, mayonnaise and toum", descAr: "قرص دجاج، بطاطا، خس، كبيس، مايونيز وثوم" },
    { en: "Falafel", no: "tomatoes pickles parsley tarator", ar: "فلافل", veg: true, prices: [["M", 250000], ["L", 300000]], descEn: "Tomatoes, pickles, parsley and taratour", descAr: "بندورة، كبيس، بقدونس وطرطور" },
    { en: "Fries Sandwich", no: "coleslaw pickles ketchup toum", ar: "بطاطا", veg: true, prices: [["M", 250000], ["L", 300000]], descEn: "Coleslaw, pickles, ketchup and toum", descAr: "كول سلو، كبيس، كاتشب وثوم" }
  ] },
  { id: "sides", en: "Sides", ar: "مقبلات", items: [
    { en: "Fries", ar: "بطاطا مقلية", veg: true, prices: [["S", 200000], ["M", 400000], ["L", 600000]] },
    { en: "Hommos", ar: "حمص", veg: true, price: 350000 },
    { en: "Box Toum", ar: "علبة ثوم", unit: "170 g", price: 100000 }
  ] },
  { id: "drinks", en: "Drinks", ar: "مشروبات", items: [
    { en: "Soft drinks", choose: [["Pepsi", "بيبسي"], ["Diet Pepsi", "بيبسي دايت"], ["7Up", "سفن أب"], ["Diet 7Up", "سفن أب دايت"], ["Mirinda", "ميرندا"]], ar: "مشروبات غازية", prices: [["can", 100000], ["1.25 L", 130000], ["2.25 L", 150000]], descEn: "Pepsi, Diet Pepsi, 7Up, Diet 7Up, Mirinda", descAr: "بيبسي، بيبسي دايت، سفن أب، سفن أب دايت، ميرندا" },
    { en: "Ice tea", ar: "آيس تي", price: 100000 },
    { en: "Ayran", ar: "لبن عيران", price: 80000 },
    { en: "Tropicana", ar: "عصير تروبيكانا", price: 80000 },
    { en: "Beer", choose: [["Almaza", "ألمازة"], ["Beirut", "بيروت"]], ar: "بيرة", price: 120000 },
    { en: "Water", ar: "مياه", prices: [["500 ml", 30000], ["1.5 L", 60000]] }
  ] }
];

const SIZES = { S: ["Small", "صغير"], M: ["Medium", "وسط"], L: ["Large", "كبير"], can: ["Can", "علبة"],
  "1.25 L": ["1.25 L", "1.25 لتر"], "2.25 L": ["2.25 L", "2.25 لتر"], "500 ml": ["500 ml", "500 مل"], "1.5 L": ["1.5 L", "1.5 لتر"],
  whole: ["Whole", "كامل"], half: ["Half", "نص"], "1 kg": ["1 kg", "كيلو"], "170 g": ["170 g", "170 غ"] };

/* Photos on the menu pages. "to" = the section it jumps to. */
const PHOTOS = [
  { to: "sandwiches", en: "Fajita", ar: "فاهيتا", img: "photos/fajita.jpg" },
  { to: "broasted", en: "Broasted", ar: "بروستد", img: "photos/broasted.jpg" },
  { to: "sandwiches", en: "Taouk", ar: "طاووق", img: "photos/taouk.jpg" },
  { to: "rotisserie", en: "Farrouj Amin", ar: "فروج مشوي", img: "photos/rotisserie.jpg" }
];
