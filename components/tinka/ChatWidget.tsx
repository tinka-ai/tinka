"use client"

import { useEffect, useState, useRef, createElement } from "react"
import Script from "next/script"
import { Send, X, Pencil, Maximize2 } from "lucide-react"

// Mascota animată Tinka (Web Component, fără dependențe — vezi
// public/tinka/README.md). Folosim React.createElement cu un nume de tag
// generic (nu JSX direct) ca să nu fie nevoie să declarăm un tip JSX nou
// pentru elementul personalizat <tinka-pet>, exact cum recomandă ghidul ei.
function petSetState(ref: React.RefObject<any>, state: string, opts?: { loop?: boolean }) {
  if (typeof ref.current?.setState === "function") ref.current.setState(state, opts)
}

const sendSound =
  "data:audio/mp3;base64,SUQzAwAAAAAAF1RTU0UAAAAPAAADTGF2ZjU2LjI0LjEwMAAAAAAAAAAAAAAA//tQxAADB..."
const receiveSound =
  "data:audio/mp3;base64,SUQzAwAAAAAAF1RTU0UAAAAPAAADTGF2ZjU2LjI0LjEwMAAAAAAAAAAAAAAA//tQxAADB..."

type Lang = "ro" | "ru" | "en"

function isLang(v: any): v is Lang {
  return v === "ro" || v === "ru" || v === "en"
}

const PLACEHOLDER: Record<Lang, string> = {
  ro: "Scrie un mesaj...",
  ru: "Введите сообщение...",
  en: "Type a message...",
}

const ERROR_TEXT: Record<Lang, { empty: string; network: string }> = {
  ro: {
    empty: "A apărut o eroare. Te rog încearcă din nou.",
    network: "Eroare de conexiune. Încearcă mai târziu.",
  },
  ru: {
    empty: "Произошла ошибка. Попробуйте ещё раз.",
    network: "Ошибка сети. Попробуйте позже.",
  },
  en: {
    empty: "An error occurred. Please try again.",
    network: "Network error. Try again later.",
  },
}

// Text de consimțământ (bifă) afișat înainte de a trimite datele mai departe.
// Colectăm strict minimul necesar: emailul e obligatoriu, nume/telefon doar dacă
// utilizatorul le-a oferit singur în conversație.
const CONSENT_TEXT: Record<
  Lang,
  { title: string; note: string; checkbox: string; confirm: string; cancel: string; sent: string }
> = {
  ro: {
    title: "Confirmă trimiterea",
    note: "Trimitem către TINKA AI doar datele minime necesare pentru a reveni cu oferta. Nu sunt partajate cu terți.",
    checkbox: "Sunt de acord cu prelucrarea datelor de mai sus pentru a primi oferta solicitată.",
    confirm: "Trimite",
    cancel: "Renunță",
    sent: "✅ Trimis! Revenim cât mai curând, inclusiv pe email.",
  },
  ru: {
    title: "Подтвердите отправку",
    note: "Мы отправим TINKA AI только минимум данных, необходимых для ответа с предложением. Данные не передаются третьим лицам.",
    checkbox: "Я согласен на обработку указанных данных для получения предложения.",
    confirm: "Отправить",
    cancel: "Отмена",
    sent: "✅ Отправлено! Скоро ответим, в том числе на email.",
  },
  en: {
    title: "Confirm sending",
    note: "We'll send TINKA AI only the minimum data needed to follow up with a quote. Not shared with third parties.",
    checkbox: "I agree to the processing of the above data to receive the requested quote.",
    confirm: "Send",
    cancel: "Cancel",
    sent: "✅ Sent! We'll get back to you soon, including by email.",
  },
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  // Limba nu mai e aleasă manual — pornim în română (primul salut e mereu în
  // română) și se actualizează singură după fiecare răspuns, pe baza limbii
  // detectate de server din mesajul userului (vezi /api/chat -> data.lang).
  const [language, setLanguage] = useState<Lang>("ro")
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<any[]>([])
  const [typing, setTyping] = useState(false)
  const [pendingLead, setPendingLead] = useState<any | null>(null)
  const [consentChecked, setConsentChecked] = useState(false)
  const [leadSending, setLeadSending] = useState(false)

  // Poziția curentă a mascotei flotante (stânga/sus în viewport), ca să putem
  // ancora butonul-creion și chatul compact lângă ea oriunde ar fi mutată —
  // mascota e liberă (drag cu mouse/deget), nu fixă într-un colț.
  const [petPos, setPetPos] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  // Chatul "de un rând" — o mini-conversație ancorată lângă mascotă, cu
  // posibilitate de extindere la fereastra completă (vezi handleOpen).
  const [compactOpen, setCompactOpen] = useState(false)
  const [quickInput, setQuickInput] = useState("")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const compactEndRef = useRef<HTMLDivElement>(null)
  const petLauncherRef = useRef<any>(null)
  const petHeaderRef = useRef<any>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typing, pendingLead, open])

  useEffect(() => {
    compactEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typing, compactOpen])

  // Dacă apare cardul de consimțământ (cere bifă + buton) cât timp suntem în
  // modul compact, nu încape decent într-o bulă mică — trecem automat la
  // fereastra completă, unde are loc.
  useEffect(() => {
    if (pendingLead && compactOpen) {
      setOpen(true)
      setCompactOpen(false)
    }
  }, [pendingLead, compactOpen])

  // Mascota rămâne mereu vizibilă și se poate muta liber (drag, inclusiv pe
  // telefon) — nu o mai ascundem când se deschide chatul. Butonul-creion și
  // chatul compact trebuie însă s-o urmărească oriunde ajunge, așa că îi
  // măsurăm poziția reală din DOM: o dată după ce elementul se înregistrează,
  // din nou după fiecare tragere ("tinka-move") și la redimensionarea
  // ferestrei (poziția implicită e right/bottom, deci se mișcă și ea la resize).
  const measurePetPos = () => {
    const el = petLauncherRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPetPos({ x: rect.left, y: rect.top, width: rect.width, height: rect.height })
  }

  useEffect(() => {
    let cancelled = false
    customElements.whenDefined("tinka-pet").then(() => {
      if (!cancelled) measurePetPos()
    })
    window.addEventListener("resize", measurePetPos)
    return () => {
      cancelled = true
      window.removeEventListener("resize", measurePetPos)
    }
  }, [])

  useEffect(() => {
    const el = petLauncherRef.current
    if (!el) return
    el.addEventListener("tinka-move", measurePetPos)
    return () => el.removeEventListener("tinka-move", measurePetPos)
  }, [])

  // Salt la trecerea cursorului peste mascotă — nu vine din fabrică (acolo
  // clicul produce salutul, nu hover-ul saltul), așa că îl adăugăm noi.
  // Strict pentru mouse: event.pointerType e 'mouse' doar când input-ul
  // real e un mouse (inclusiv pe tabletă/mobil, dacă are mouse conectat);
  // pe atingere cu degetul tipul e 'touch' și nu declanșăm nimic, exact ca
  // urmărirea cursorului din idle, care are deja aceeași gardă în bibliotecă.
  useEffect(() => {
    const el = petLauncherRef.current
    if (!el) return
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") petSetState(petLauncherRef, "jumping")
    }
    el.addEventListener("pointerenter", onEnter)
    return () => el.removeEventListener("pointerenter", onEnter)
  }, [])

  // Pornește conversația cu un singur mesaj de salut, care deja întreabă cu
  // ce poate ajuta — fără pas separat de alegere a limbii (limba se
  // detectează din primul răspuns al userului, vezi sendMessage).
  const startConversation = () => {
    petSetState(petHeaderRef, "waving")
    setMessages([
      { role: "assistant", content: "Salut! 👋 Eu sunt Tinka AI. Cu ce te pot ajuta?" }
    ])
  }

  // ✅ AUTOSTART - se deschide automat după 2 secunde, dar o singură dată per sesiune
  useEffect(() => {
    if (typeof window === "undefined") return
    if (sessionStorage.getItem("tinka_chat_autoopened")) return

    const timer = setTimeout(() => {
      sessionStorage.setItem("tinka_chat_autoopened", "1")
      setOpen(true)
      startConversation()
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  // Extinde la fereastra completă — folosit atât de butonul de extindere din
  // chatul compact, cât și (dacă rămâne nevoie) de orice alt punct de intrare.
  const handleOpen = () => {
    setOpen(true)
    setCompactOpen(false)
    if (messages.length === 0) startConversation()
  }

  // Comutatorul creionului: deschide/închide chatul compact de lângă
  // mascotă. Prima dată când se deschide, pornește conversația (salutul),
  // exact ca și cum asistentul salută spontan.
  const toggleCompact = () => {
    const next = !compactOpen
    setCompactOpen(next)
    if (next && messages.length === 0) startConversation()
  }

  // Trimiterea din chatul compact rămâne în chatul compact — nu mai sare
  // automat la fereastra extinsă. Extinderea e o alegere separată a
  // utilizatorului (butonul Maximize2).
  const submitQuickComposer = () => {
    const text = quickInput.trim()
    if (!text) return
    setQuickInput("")
    if (messages.length === 0) startConversation()
    sendMessage(text)
  }

  const playSound = (src: string) => {
    const audio = new Audio(src)
    audio.volume = 0.35
    audio.play().catch(() => {})
  }

  // textOverride permite trimiterea directă a textului scris în chatul
  // compact, fără să depindem de starea `input` (care s-ar actualiza abia la
  // următorul render și ar ajunge "veche" dacă am apela sendMessage() imediat
  // după setInput()).
  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim()
    if (!text) return

    playSound(sendSound)

    const newMessages = [...messages, { role: "user", content: text }]
    setMessages(newMessages)
    setInput("")
    setTyping(true)
    petSetState(petHeaderRef, "waiting")

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages })
      })

      const data = await res.json()
      // Limba conversației vine acum din detectarea server-ului (bazată pe
      // mesajul userului), nu dintr-un selector — o sincronizăm local pentru
      // texte statice (placeholder, cardul de consimțământ).
      const detectedLang: Lang = isLang(data?.lang) ? data.lang : language
      setLanguage(detectedLang)

      const reply = data?.bot?.trim()

      // ✅ dacă backend semnalează un lead -> NU trimitem automat.
      // Arătăm un card de consimțământ (bifă) și trimitem doar după confirmarea explicită.
      if (data?.action === "send_lead" && data?.lead) {
        setPendingLead(data.lead)
        setConsentChecked(false)
      }

      if (!reply || reply.length === 0) {
        console.error("❌ Empty bot reply:", data)
        petSetState(petHeaderRef, "failed")
        setMessages([...newMessages, { role: "assistant", content: ERROR_TEXT[detectedLang].empty }])
        setTyping(false)
        return
      }

      playSound(receiveSound)
      petSetState(petHeaderRef, "review", { loop: false })
      setMessages([...newMessages, { role: "assistant", content: reply }])
    } catch (error) {
      console.error("❌ Fetch error:", error)
      petSetState(petHeaderRef, "failed")
      setMessages([...newMessages, { role: "assistant", content: ERROR_TEXT[language].network }])
    } finally {
      setTyping(false)
    }
  }

  const handleKeyDown = (e: any) => {
    if (e.key === "Enter") sendMessage()
  }

  // ✅ Trimite lead-ul DOAR după bifa explicită de consimțământ.
  // Includem textul exact al consimțământului + momentul (client) — pentru
  // demonstrarea acordului (Art. 7(1) GDPR), pe lângă timestamp-ul + IP-ul
  // capturate server-side în /api/lead.
  const confirmSendLead = async () => {
    if (!pendingLead || !consentChecked || leadSending) return
    setLeadSending(true)
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pendingLead.name,
          email: pendingLead.email,
          phone: pendingLead.phone,
          offer_final: pendingLead.offer_final,
          conversation: pendingLead.conversation,
          consentText: CONSENT_TEXT[language].checkbox,
          consentGivenAt: new Date().toISOString(),
        })
      })
      setMessages(prev => [...prev, { role: "assistant", content: CONSENT_TEXT[language].sent }])
    } catch (e) {
      console.error("❌ Lead send failed:", e)
    } finally {
      setLeadSending(false)
      setPendingLead(null)
      setConsentChecked(false)
    }
  }

  const cancelSendLead = () => {
    setPendingLead(null)
    setConsentChecked(false)
  }

  const COMPACT_W = 272
  const COMPACT_H = 320
  const COMPACT_GAP = 14 // spațiu liber între mascotă și bulă — nu trebuie s-o acopere

  // Bula stă ALĂTURI de mascotă (ca un dialog), niciodată peste ea: încercăm
  // întâi în stânga ei (poziția ei implicită e jos-dreapta, deci stânga e
  // direcția naturală cu loc); dacă mascota a fost trasă prea aproape de
  // marginea stângă și nu mai încape acolo, trecem bula în dreapta ei.
  const compactPos = (() => {
    if (!petPos) return null
    const leftSide = petPos.x - COMPACT_GAP - COMPACT_W
    const left =
      leftSide >= 8 ? leftSide : Math.min(petPos.x + petPos.width + COMPACT_GAP, window.innerWidth - COMPACT_W - 8)
    const top = Math.max(
      8,
      Math.min(petPos.y + petPos.height / 2 - COMPACT_H / 2, window.innerHeight - COMPACT_H - 8)
    )
    return { left, top }
  })()

  return (
    <>
      <Script src="/tinka/tinka.js" strategy="afterInteractive" />

      {/* Mascota flotantă — reprezintă chatul în sine, rămâne mereu vizibilă
          și se poate muta liber prin tragere (mouse sau deget), ca
          utilizatorul s-o dea la o parte dacă îi stă în cale. Chatul se
          deschide din butonul-creion de mai jos, nu din clic pe mascotă
          (clicul pe ea doar îi declanșează propriul salut animat). */}
      {createElement("tinka-pet", {
        ref: petLauncherRef,
        size: "64",
        label: "Tinka AI",
        style: { "--tinka-z-index": 50 } as any,
      })}

      {/* Buton-creion + chat compact, ancorate lângă poziția curentă a
          mascotei (urmărită în petPos). Ascunse când panoul complet e
          deschis, ca să nu dubleze căsuța de scris de acolo. */}
      {!open && petPos && (
        <>
          <button
            onClick={toggleCompact}
            aria-label="Scrie un mesaj către TINKA AI"
            className="fixed z-[51] w-8 h-8 rounded-full bg-slate-950 border border-sky-400/50
              text-sky-300 shadow-lg flex items-center justify-center hover:bg-slate-800 transition"
            style={{ left: petPos.x + petPos.width - 20, top: petPos.y + petPos.height - 20 }}
          >
            <Pencil size={14} />
          </button>

          {compactOpen && compactPos && (
            <div
              className="fixed z-[51] flex flex-col bg-slate-950/95 border border-sky-400/40
                rounded-2xl shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out]"
              style={{
                left: compactPos.left,
                top: compactPos.top,
                width: COMPACT_W,
                height: COMPACT_H,
              }}
            >
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 shrink-0">
                <span className="text-xs font-semibold text-white/90">TINKA AI</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleOpen}
                    aria-label="Extinde chatul"
                    className="text-white/60 hover:text-white p-1 rounded transition"
                  >
                    <Maximize2 size={13} />
                  </button>
                  <button
                    onClick={() => setCompactOpen(false)}
                    aria-label="Închide"
                    className="text-white/60 hover:text-white p-1 rounded transition"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-2.5 overflow-y-auto space-y-2">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-1.5 px-2 rounded-lg max-w-[85%] text-xs leading-snug ${
                      msg.role === "user"
                        ? "bg-sky-600 text-white ml-auto"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    {msg.content}
                  </div>
                ))}
                {typing && (
                  <div className="p-1.5 rounded-lg bg-white/10 w-10 flex justify-center">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce delay-150"></span>
                      <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce delay-300"></span>
                    </div>
                  </div>
                )}
                <div ref={compactEndRef} />
              </div>

              <div className="p-2 border-t border-white/10 flex gap-1.5 shrink-0">
                <input
                  autoFocus
                  className="flex-1 bg-white/10 text-white text-xs placeholder:text-neutral-400
                    rounded-lg px-2 py-1.5 outline-none min-w-0"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitQuickComposer()}
                  placeholder={PLACEHOLDER[language]}
                />
                <button
                  onClick={submitQuickComposer}
                  aria-label="Trimite"
                  className="shrink-0 bg-sky-500 hover:bg-sky-400 text-white p-1.5 rounded-lg transition"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Chat Window */}
      {open && (
        <div
          className="fixed bottom-24 right-6 w-80 h-[480px] bg-white dark:bg-neutral-900 shadow-2xl
          rounded-2xl flex flex-col overflow-hidden z-50 border border-neutral-200 dark:border-neutral-700
          animate-[slideUp_0.3s_ease-out]"
        >
          {/* Header */}
          <div className="bg-slate-950 text-white p-3 flex items-center gap-2 shadow-md">
            <div className="w-11 h-11 flex items-center justify-center shrink-0">
              {createElement("tinka-pet", {
                ref: petHeaderRef,
                inline: "",
                "no-drag": "",
                "no-follow": "",
                size: "44",
                label: "Tinka AI",
              })}
            </div>
            <span className="font-semibold text-sm">TINKA AI</span>

            <button className="ml-auto" onClick={() => setOpen(false)} aria-label="Închide chatul">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg max-w-[85%] text-sm leading-snug transition ${
                  msg.role === "user"
                    ? "bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100 self-end ml-auto"
                    : "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-200"
                }`}
              >
                {msg.content}
              </div>
            ))}

            {/* ✅ Card de consimțământ — apare doar când AI-ul are datele minime (email) și
                cere confirmare explicită înainte de a trimite orice mai departe. */}
            {pendingLead && (
              <div className="p-3 bg-gradient-to-br from-sky-50 to-blue-50 dark:from-neutral-800 dark:to-neutral-700 rounded-xl border border-sky-200 dark:border-sky-700 animate-[fadeIn_0.3s_ease-out] space-y-2">
                <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {CONSENT_TEXT[language].title}
                </div>
                <div className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-snug">
                  {CONSENT_TEXT[language].note}
                </div>
                <div className="text-[11px] text-neutral-700 dark:text-neutral-300 bg-white/60 dark:bg-neutral-900/40 rounded-lg px-2 py-1.5">
                  {pendingLead.email && <div>📧 {pendingLead.email}</div>}
                  {pendingLead.name && <div>👤 {pendingLead.name}</div>}
                  {pendingLead.phone && <div>📞 {pendingLead.phone}</div>}
                </div>
                <label className="flex items-start gap-2 text-[11px] text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>{CONSENT_TEXT[language].checkbox}</span>
                </label>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={cancelSendLead}
                    className="flex-1 text-[11px] py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-300 hover:bg-white/50 dark:hover:bg-neutral-600 transition"
                  >
                    {CONSENT_TEXT[language].cancel}
                  </button>
                  <button
                    onClick={confirmSendLead}
                    disabled={!consentChecked || leadSending}
                    className={`flex-1 text-[11px] py-1.5 rounded-lg font-semibold transition ${
                      consentChecked && !leadSending
                        ? "bg-sky-500 hover:bg-sky-400 text-white"
                        : "bg-neutral-300 dark:bg-neutral-600 text-neutral-500 cursor-not-allowed"
                    }`}
                  >
                    {leadSending ? "…" : CONSENT_TEXT[language].confirm}
                  </button>
                </div>
              </div>
            )}

            {typing && (
              <div className="p-2 rounded-lg bg-neutral-200 dark:bg-neutral-800 w-14 flex justify-center">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce delay-150"></span>
                  <span className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-700 flex gap-2">
            <input
              className="flex-1 border border-neutral-300 dark:border-neutral-700
              bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-200
              px-2 py-1 rounded-lg text-sm transition"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={PLACEHOLDER[language]}
            />
            <button
              onClick={() => sendMessage()}
              aria-label="Trimite mesajul"
              className="bg-sky-500 hover:bg-sky-400 text-white p-2 rounded-lg shadow transition"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </>
  )
}
