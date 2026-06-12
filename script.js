/* =====================================================================
   VIP მოწვევა — check-in logic (vanilla JS, no build step)
   ---------------------------------------------------------------------
   EVERYTHING you'll want to edit lives in the CONFIG block right below.
   ===================================================================== */

/* ============================ CONFIG ============================ */

/* 1) Paste your Apps Script Web App "/exec" URL here (see README step 1). */
const WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbwPt-mE3n2xOOYiSLRpPGvyAEaf6NSe2igHp06N54Z94CM4qrC1MzxEdes7CPLMVSLVKg/exec"

/* 2) Secret for the host-only admin board: open ?admin=giviko  (CHANGE THIS!) */
const ADMIN_SECRET = "giviko"

/* 3) Real party details — shown on success (except Lika). Edit freely. */
const PARTY = {
  address: "კორნელი კეკელიძის 23",
  doorCode: "30B",
  floor: "მე-9 სართული",
  time: "18:00",
  bring: "მხოლოდ მხიარული და სასიამოვნო განწყობა 😄",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=კორნელი+კეკელიძის+23+თბილისი",
}

/* 4) Guest list. Each `hint` is a placeholder — YOU rewrite the jokes.
   NOTE: song paths point at the mp3 files that already exist in /songs.
   (Your folder has gio.mp3 + alex.mp3 + lika.mp3 is not added yet.) */
const GUESTS = [
  {
    names: ["სოფო", "sopo", "sofo"],
    question:
      "გაიხსენე იმ გოგოს სახელი და გვარი, რომლის შესახებაც გივიკომ ვოისები გამოგიგზავნა და დღემდე არ მოგისმენია.",
    answers: [
      "ქეთი ბენიძე",
      "keti benidze",
      "ქეთი",
      "keti",
      "ბენიძე",
      "benidze",
    ],
    reveal: "ქეთი ბენიძე",
    hint: "მოგესმინა ვოისებისთვის და გაიგებდი",
    song: "songs/sopo.mp3",
  },

  {
    names: ["ქეთი წულაძე", "keti tsuladze", "წულაძე", "tsuladze"],
    surname: "Tsuladze", // ONLY via disambiguation → წულაძე
    question:
      "რომელი თანამშრომლის გამო გებრალებოდა გივიკო თოხაძე და მიგაჩნდა, რომ უყურადღებოდ მიატოვა?",
    answers: [
      "ელენე",
      "elene",
      "ელენე თარხნიშვილი",
      "elene tarkhnishvili",
      "თარხნიშვილი",
      "tarkhnishvili",
    ],
    reveal: "ელენე",
    hint: "ცხობა უყვარდა, მაგრამ ბოლოს თავის თავი დაქუქა",
    song: "songs/keti.mp3",
  },

  {
    names: [
      "ქეთო მესაბლიშვილი",
      "keto mesablishvili",
      "ქეთევანი",
      "ketevani",
      "მესაბლიშვილი",
      "mesablishvili",
    ],
    surname: "Mesablishvili", // ONLY via disambiguation → მესაბლიშვილი
    question: "რომელია გივიკოს საყვარელი ტეილორის სიმღერა?",
    answers: ["blank space", "blankspace", "ბლენქ სფეის"],
    reveal: "Blank Space",
    hint: "ექსების ძალიან გრძელი სია მაქვს",
    song: "songs/keto.mp3",
  },

  {
    names: ["ანა", "ana", "ანნა", "anna"],
    question: "რისი ეშინია გივიკოს და არ იმჩნევდა?",
    answers: [
      "კალია",
      "კალიები",
      "grasshopper",
      "grasshoppers",
      "locust",
      "locusts",
      "kalia",
    ],
    reveal: "კალია",
    hint: "მეშინია არაა ხო გესმიის, უბრალოდ დახტის და არ მსიამოვნებს",
    song: "songs/ana.mp3",
  },

  {
    names: ["ლიკა", "lika"],
    question: "რა არის ლუკა ყაულაშვილის საყვარელი ფრაზა?",
    answers: ["სასრული", "sasruli"],
    reveal: "სასრული",
    hint: "სია გვჭირდება",
    song: "songs/lika.mp3",
    spain: true,
  },

  {
    names: ["ლაშა", "lasha"],
    question: "რამდენი გრადუსით შეუძლიათ გივიკოს და ბუს თავის მოტრიალება?",
    answers: ["180", "180 გრადუსი", "180 degrees", "180°"],
    reveal: "180",
    hint: "ტატოს ჰკითხე",
    song: "songs/lasha.mp3",
  },

  {
    names: ["გიორგი", "giorgi", "gio"],
    question: "რა ქვია Locked In გივიკოს ახალ ქრაშს?",
    answers: [
      "ანუკა ჩიტიშვილი",
      "anuka chitishvili",
      "ანუკა",
      "anuka",
      "ჩიტიშვილი",
      "chitishvili",
    ],
    reveal: "ანუკა ჩიტიშვილი",
    hint: "დათოს ეგონა ბოლოს ამოგვიქაჩა",
    song: "songs/gio.mp3",
  },

  {
    names: ["ტატო", "tato"],
    question:
      "რა ერქვა გივიკოს მასტერშეფის ქრაშს, რომელსაც ყვავილები გაუგზავნა?",
    answers: ["მარიკა", "marika"],
    reveal: "მარიკა",
    hint: "ყოველ მიწერაზე ყვავილების გაგზავნას რომ ელოდებოდა",
    song: "songs/tato.mp3",
  },

  {
    names: ["ოთო", "oto"],
    question: "2003 წელს რამდენი წლის იყო გივიკო?",
    answers: ["ათიანა", "atiana"],
    reveal: "ათიანა",
    hint: "გორში გაიკითხე, ეცოდინებათ",
    song: "songs/oto.mp3",
  },

  {
    names: [
      "ალექსა",
      "ალექსანდრე",
      "aleksa",
      "aleksandre",
      "alexa",
      "aleksandr",
    ],
    question:
      "გივიკომ ბოლოს რა გიყიდა, რომელიც შენ ლიბრეში იყიდება და ნაყინების მაცივრის წინ დევს?",
    answers: [
      "nut & go",
      "nut and go",
      "nutgo",
      "nut go",
      "nut&go",
      "ნათ ენდ გო",
    ],
    reveal: "Nut & Go",
    hint: "პადელში მაგას გიშვები ჩემ წინააღმდეგ თუ ხარ",
    song: "songs/alex.mp3",
  },

  {
    names: ["გიგიშა", "gigisha", "gigi"],
    question: "რა ქვია იმ ადგილს, სადაც გივიკო უნდა მოხვდეს და ცაში ახედოს?",
    answers: ["სუფსა", "supsa"],
    reveal: "სუფსა",
    hint: "იამალივით ვარსკვლავია",
    song: "songs/gigisha.mp3",
  },
]

/* Ambiguous "Keti/Keto" first names → always force the disambiguation modal.
   The two guests above (#2 წულაძე, #3 მესაბლიშვილი) are reachable ONLY this way. */
const AMBIGUOUS_NAMES = ["keti", "ქეთი", "keto", "ketevani", "ქეთო", "ქეთევანი"]
const DISAMBIG = { 1: GUESTS[1], 2: GUESTS[2] } // წულაძე → #2, მესაბლიშვილი → #3

/* ---- UI copy ---- */
const COPY = {
  notFound: "ჰმ, სიაში ვერ გნახე 🤔 — სცადე თავიდან.",
  wrong:
    "შესვლა აკრძალულია 🚫 — კარი დაკეტილია. მოსვი ერთი ყლუპი და სცადე თავიდან 🍷",
  seeYou: "ხვალ სუფრასთან გელოდები!",
  spain:
    "ლიკა, ვიცით ესპანეთში ხარ — ადგილს და ღვინის ჭიქას შეგინახავთ. Te echamos de menos! 🍷",
  muteOn: "🔊 გააჩუმე",
  muteOff: "🔇 ჩართე",
}

/* ============================ LOGIC ============================ */

const $ = (id) => document.getElementById(id)
const norm = (s) => (s || "").toString().trim().toLowerCase()
const esc = (s) =>
  String(s == null ? "" : s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  )

let currentGuest = null
let wrongCount = 0
let currentAudio = null

/* ---- screen switching ---- */
function showScreen(id) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("is-active"))
  const el = $(id)
  if (el) el.classList.add("is-active")
}

/* ---- name matching ---- */
function findGuest(input) {
  const n = norm(input)
  if (!n) return { empty: true }
  if (AMBIGUOUS_NAMES.includes(n)) return { ambiguous: true }
  for (const g of GUESTS) {
    if (g.names.some((name) => norm(name) === n)) return { guest: g }
  }
  return { notFound: true }
}

/* ---- answer matching: case-insensitive, trimmed, contains ---- */
function isCorrect(guest, input) {
  const n = norm(input)
  if (!n) return false
  return guest.answers.some((a) => {
    const na = norm(a)
    return na.length > 0 && n.includes(na)
  })
}

/* ---- progressive reveal string ----
   Shown only after a wrong submit. Each wrong reveals one more leading
   char (wrong #1 → 1 char), capped so the final char is never revealed. */
function buildReveal(revealStr, wc) {
  const show = Math.min(wc, revealStr.length - 1) // chars to expose (cap: never last)
  let out = ""
  for (let i = 0; i < revealStr.length; i++) {
    const ch = revealStr[i]
    if (ch === " ") {
      out += " "
      continue
    } // keep spaces visible
    out += i < show ? ch : "•"
  }
  return out
}

/* ---- audio ---- */
function playSong(src) {
  try {
    stopSong()
    currentAudio = new Audio(src)
    currentAudio.play().catch(() => {}) // missing file / blocked → fail silently
  } catch (e) {
    /* ignore */
  }
}
function stopSong() {
  if (currentAudio) {
    try {
      currentAudio.pause()
    } catch (e) {}
    currentAudio = null
  }
}

/* ---- confetti ---- */
function celebrate() {
  if (typeof confetti !== "function") return
  const colors = ["#d4af37", "#f5d27a", "#b8860b", "#7a0c22", "#fff7e0"]
  confetti({
    particleCount: 80,
    spread: 72,
    startVelocity: 45,
    origin: { y: 0.62 },
    colors,
  })
  setTimeout(
    () =>
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors,
      }),
    160,
  )
  setTimeout(
    () =>
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors,
      }),
    320,
  )
}

/* ---- party / spain cards ---- */
function renderParty() {
  const rows = [
    ["📍", "მისამართი", esc(PARTY.address)],
    ["🔑", "დომოფონის კოდი", esc(PARTY.doorCode)],
    ["🏢", "სართული", esc(PARTY.floor)],
    ["🕕", "დაწყება", esc(PARTY.time)],
    ["🎁", "წამოიღე", esc(PARTY.bring)],
  ]
    .map(
      ([emoji, label, val]) => `
      <div class="party-row">
        <span class="emoji">${emoji}</span>
        <div>
          <div class="party-label">${label}</div>
          <div class="party-val">${val}</div>
        </div>
      </div>`,
    )
    .join("")

  $("party-card").innerHTML =
    rows +
    `<a class="btn btn-map" href="${esc(PARTY.mapsUrl)}" target="_blank" rel="noopener">🗺️ რუკაზე ნახვა</a>`
  $("party-card").hidden = false
  $("spain-card").hidden = true
}

function renderSpain() {
  $("spain-card").textContent = COPY.spain
  $("spain-card").hidden = false
  $("party-card").hidden = true
}

/* ---- log check-in (fire-and-forget; never blocks the celebration) ---- */
function logCheckin(guest) {
  const status = guest.spain ? "Can't attend (Spain)" : "Confirmed"
  const payload = { name: guest.names[0], surname: guest.surname || "", status }
  if (!WEB_APP_URL || WEB_APP_URL.indexOf("PASTE_") !== -1) return // not configured yet
  try {
    // No custom Content-Type → text/plain → avoids CORS preflight.
    fetch(WEB_APP_URL, { method: "POST", body: JSON.stringify(payload) }).catch(
      () => {},
    )
  } catch (e) {
    /* ignore */
  }
}

/* ---- flow: go to question ---- */
function goToQuestion(guest) {
  currentGuest = guest
  wrongCount = 0
  $("q-guest").textContent = guest.names[0]
  $("q-text").textContent = guest.question
  $("answer-input").value = ""
  $("denied").hidden = true
  // static hint is visible from the start
  $("hint-text").textContent = guest.hint
  $("hint-box").hidden = false
  $("reveal-box").hidden = true
  showScreen("screen-question")
  setTimeout(() => $("answer-input").focus(), 250)
}

/* ---- flow: wrong answer ---- */
function showDenied() {
  $("denied").textContent = COPY.wrong
  $("denied").hidden = false
  // restart shake animation
  $("denied").classList.remove("denied")
  void $("denied").offsetWidth
  $("denied").classList.add("denied")

  $("hint-text").textContent = currentGuest.hint
  $("hint-box").hidden = false

  // letter-by-letter reveal — appears only after a wrong submit, grows each time
  $("reveal-chip").textContent = buildReveal(currentGuest.reveal, wrongCount)
  $("reveal-box").hidden = false

  $("answer-input").value = ""
  $("answer-input").focus()
}

/* ---- flow: correct answer → VIP celebration ----
   playSong() runs synchronously inside the Submit tap, so iOS allows audio. */
function onCorrect(guest) {
  playSong(guest.song)

  $("success-headline").textContent =
    `VIP სტუმარი ${guest.names[0]} სისტემაშია! 🎉`
  $("mute-btn").textContent = COPY.muteOn

  if (guest.spain) {
    $("success-sub").hidden = true
    renderSpain()
  } else {
    $("success-sub").textContent = COPY.seeYou
    $("success-sub").hidden = false
    renderParty()
  }

  showScreen("screen-success")
  celebrate()
  logCheckin(guest)
}

/* ---- disambiguation modal ---- */
function openModal() {
  $("modal-disambig").hidden = false
}
function closeModal() {
  $("modal-disambig").hidden = true
}

/* ============================ ADMIN ============================ */
function formatTime(iso) {
  if (!iso) return ""
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ""
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function renderAdmin(data) {
  const rows = data && Array.isArray(data.rows) ? data.rows.slice() : []
  rows.sort((a, b) =>
    String(b.timestamp || "").localeCompare(String(a.timestamp || "")),
  )

  const confirmed = rows.filter((r) => /confirm/i.test(r.status || "")).length
  const cant = rows.filter((r) =>
    /spain|can.?t attend/i.test(r.status || ""),
  ).length
  $("admin-counts").textContent =
    `${confirmed} დადასტურებული · ${cant} ვერ მოვა`

  if (!rows.length) {
    $("admin-list").innerHTML =
      `<p class="admin-empty">ჯერ არავინ ჩაირიცხა 🍷</p>`
    return
  }

  $("admin-list").innerHTML = rows
    .map((r) => {
      const spain = /spain|can.?t attend/i.test(r.status || "")
      return `<div class="admin-row ${spain ? "is-spain" : ""}">
        <div class="ar-name">${esc(r.name)} <span class="ar-sur">${esc(r.surname)}</span></div>
        <div class="ar-meta">
          <span class="ar-status">${esc(r.status)}</span>
          <span class="ar-time">${formatTime(r.timestamp)}</span>
        </div>
      </div>`
    })
    .join("")
}

/* JSONP read — avoids Apps Script CORS issues (no fetch for admin). */
function loadAdmin() {
  if (!WEB_APP_URL || WEB_APP_URL.indexOf("PASTE_") !== -1) {
    $("admin-counts").textContent =
      "⚠️ WEB_APP_URL არ არის კონფიგურირებული (იხ. README)."
    return
  }
  const cb = "__vipcb_" + Date.now()
  const s = document.createElement("script")
  window[cb] = function (data) {
    try {
      renderAdmin(data)
    } catch (e) {}
    delete window[cb]
    if (s.parentNode) s.parentNode.removeChild(s)
  }
  s.onerror = function () {
    $("admin-counts").textContent = "⚠️ ვერ ჩაიტვირთა — შეამოწმე WEB_APP_URL."
    delete window[cb]
    if (s.parentNode) s.parentNode.removeChild(s)
  }
  s.src =
    WEB_APP_URL +
    (WEB_APP_URL.indexOf("?") === -1 ? "?" : "&") +
    "callback=" +
    cb +
    "&_=" +
    Date.now()
  document.body.appendChild(s)
}

function initAdmin() {
  showScreen("screen-admin")
  loadAdmin()
  setInterval(loadAdmin, 15000)
}

/* ============================ WIRING ============================ */
function initInvite() {
  showScreen("screen-landing")

  $("name-form").addEventListener("submit", (e) => {
    e.preventDefault()
    const res = findGuest($("name-input").value)
    if (res.empty) return
    if (res.ambiguous) {
      openModal()
      return
    }
    if (res.guest) {
      $("name-error").hidden = true
      goToQuestion(res.guest)
      return
    }
    $("name-error").textContent = COPY.notFound
    $("name-error").hidden = false
  })

  $("answer-form").addEventListener("submit", (e) => {
    e.preventDefault()
    if (!currentGuest) return
    if (isCorrect(currentGuest, $("answer-input").value)) {
      onCorrect(currentGuest)
    } else {
      wrongCount++
      showDenied()
    }
  })

  document.querySelectorAll("[data-disambig]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const guest = DISAMBIG[btn.getAttribute("data-disambig")]
      closeModal()
      if (guest) goToQuestion(guest)
    })
  })
  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", closeModal)
  })

  $("mute-btn").addEventListener("click", () => {
    if (!currentAudio) return
    if (currentAudio.paused) {
      currentAudio.play().catch(() => {})
      $("mute-btn").textContent = COPY.muteOn
    } else {
      currentAudio.pause()
      $("mute-btn").textContent = COPY.muteOff
    }
  })
}

/* ---- entry point: admin gate vs normal invite ---- */
;(function main() {
  const params = new URLSearchParams(location.search)
  if (params.get("admin") === ADMIN_SECRET) {
    initAdmin()
  } else {
    initInvite()
  }
})()
