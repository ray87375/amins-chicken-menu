/* Landing page: social buttons and the customer sign-up. Settings are in menu.js. */
const $ = id => document.getElementById(id);
const LIVE = /vercel\.app$/.test(location.hostname);

Object.entries(SOCIAL).forEach(([name, url]) => {
  if (!url && LIVE) return;
  const el = document.createElement(url ? "a" : "span");
  el.textContent = url ? name : name + " (link needed)";
  if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; }
  $("social").append(el);
});

/* 81 742 086, 081742086, 0096181742086 and +961 81 742 086 all become 96181742086 */
function cleanPhone(v) {
  let d = v.replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).trim();
  const intl = /^(\+|00)/.test(d);
  d = d.replace(/\D/g, "").replace(/^00/, "");
  if (!intl && !/^961\d{7,8}$/.test(d)) d = "961" + d.replace(/^0/, "");
  if (d.startsWith("961")) return /^961\d{7,8}$/.test(d) ? d : "";
  return d.length >= 8 && d.length <= 15 ? d : "";
}
const say = (en, ar) => { $("su-err").textContent = `${en} ${ar}`; $("su-err").hidden = false; };
function finish(en, ar) {
  $("su-b").innerHTML = '<div class="done" role="status" tabindex="-1"><p></p><p lang="ar" dir="rtl"></p></div>';
  const [a, b] = $("su-b").querySelectorAll("p");
  a.textContent = en; b.textContent = ar;
  $("su-f").hidden = true;
  $("su-b").firstChild.focus();
}

$("join").addEventListener("click", () => $("signup").showModal());
$("su-x").addEventListener("click", () => closeSheet($("signup")));
$("su").addEventListener("input", () => { $("su-err").hidden = true; });
$("su").addEventListener("submit", async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (f.website) return;                                   // only bots fill this in
  const p = { first: f.first.trim(), last: f.last.trim(), phone: cleanPhone(f.phone), email: f.email.trim() };
  if (!p.first) { say("Please add your first name.", "أضف اسمك من فضلك."); return $("first").focus(); }
  if (!p.last) { say("Please add your last name.", "أضف شهرتك من فضلك."); return $("last").focus(); }
  if (!p.phone) { say("Please check your phone number.", "تأكد من رقم الهاتف من فضلك."); return $("phone").focus(); }
  if (p.email && !$("email").checkValidity()) { say("Please check your email, or leave it empty.", "تأكد من البريد الإلكتروني أو اتركه فارغاً."); return $("email").focus(); }
  const remember = () => { try { localStorage.setItem("amins-member", JSON.stringify({ first: p.first, last: p.last, phone: p.phone })); } catch (err) {} };

  if (!SIGNUP_URL) {
    const text = ["*New customer sign-up / تسجيل زبون جديد*", `First name / الاسم: ${p.first}`, `Last name / الشهرة: ${p.last}`, `Phone / الهاتف: +${p.phone}`, p.email && `Email / البريد: ${p.email}`, "I'd like to get news and offers from Amin's Chicken."].filter(Boolean).join("\n");
    remember();
    const a = document.createElement("a");
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; a.target = "_blank"; a.rel = "noopener"; a.click();
    return finish("Almost done. WhatsApp opens with your details: press send there to finish signing up.", "بقيت خطوة واحدة. يفتح واتساب مع بياناتك: اضغط إرسال لإتمام التسجيل.");
  }
  const go = $("su-go"); go.disabled = true;
  try {
    const r = await fetch(SIGNUP_URL, { method: "POST", body: JSON.stringify(p) });
    if (!(await r.json()).ok) throw 0;
    remember();
    finish(`Thank you, ${p.first}. You're signed up, and we'll send you our customer offers.`, `شكراً ${p.first}. تم تسجيلك وسنرسل لك عروض الزبائن.`);
  } catch (err) {
    say("That didn't go through. Please try again.", "لم يتم التسجيل. حاول مرة أخرى من فضلك.");
  }
  go.disabled = false;
});
