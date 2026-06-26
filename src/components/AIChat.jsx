import { useState, useRef, useEffect } from "react";

const responses = {
  flood: "Flood safety tips: Move to higher ground immediately. Avoid walking through moving water. Turn off electricity at the main breaker if safe. Keep emergency supplies ready.",
  fire: "Fire emergency: Evacuate immediately via nearest exit. Call fire department. Stay low to avoid smoke. Do NOT use elevators. Meet at designated assembly point.",
  earthquake: "Earthquake response: Drop, Cover, Hold On. Stay away from windows. If outdoors, move to open area. After shaking stops, check for injuries and gas leaks.",
  shelter: "Nearest shelters are tracked in real-time. Check the Shelters page for live occupancy data. Most shelters provide food, water, and basic medical aid.",
  rescue: "For rescue operations, use the SOS button or contact local emergency services. NGOs are deployed across all sectors for rapid response.",
  food: "Food distribution centers are active at Sector 5, 8, and 12. Each person receives 2 meals/day. Water bottles available at all shelter locations.",
  medical: "Medical camps are operational at Sector 3 and 7. For critical emergencies, use the SOS button. First aid kits available at all NGO centers.",
  volunteer: "To volunteer, contact any NGO coordination center. Training provided on-site. Register through the Volunteer Management page.",
  default: "I can help with disaster information, safety tips, shelter locations, and emergency guidance. Try asking about floods, fires, earthquakes, shelters, food, medical aid, or volunteering.",
};

function getResponse(input) {
  const lower = input.toLowerCase();
  if (lower.includes("flood") || lower.includes("water")) return responses.flood;
  if (lower.includes("fire") || lower.includes("burn")) return responses.fire;
  if (lower.includes("earthquake") || lower.includes("quake") || lower.includes("tremor")) return responses.earthquake;
  if (lower.includes("shelter") || lower.includes("safe") || lower.includes("stay")) return responses.shelter;
  if (lower.includes("rescue") || lower.includes("help") || lower.includes("emergency")) return responses.rescue;
  if (lower.includes("food") || lower.includes("eat") || lower.includes("meal") || lower.includes("water")) return responses.food;
  if (lower.includes("medical") || lower.includes("health") || lower.includes("injury") || lower.includes("doctor")) return responses.medical;
  if (lower.includes("volunteer") || lower.includes("join") || lower.includes("help others")) return responses.volunteer;
  return responses.default;
}

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! I'm your AI Disaster Assistant. Ask me anything about safety, shelters, food, medical aid, or emergency procedures." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { role: "ai", text: getResponse(userMsg) }]);
      setTyping(false);
    }, 800 + Math.random() * 700);
  };

  return (
    <>
      <button onClick={() => setOpen(!open)} className={`fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${open ? "bg-slate-800 rotate-90" : "bg-gradient-to-br from-blue-500 to-indigo-600 hover:scale-110 shadow-blue-500/30"}`}>
        {open ? (
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 left-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col" style={{ height: "500px" }}>
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            </div>
            <div>
              <p className="font-bold text-white">AI Disaster Assistant</p>
              <p className="text-xs text-blue-100">Always available to help</p>
            </div>
            <div className="ml-auto w-3 h-3 bg-green-400 rounded-full animate-pulse" />
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-br-md"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-md"
                }`}>{m.text}</div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-700 px-4 py-3 rounded-2xl rounded-bl-md">
                  <div className="flex gap-1"><span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} /><span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} /><span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} /></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-3 border-t border-slate-200 dark:border-slate-700">
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about disasters, safety, shelters..." className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm" />
              <button onClick={send} className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white hover:shadow-lg transition shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {["Flood safety", "Find shelter", "Food aid", "Medical help"].map((q) => (
                <button key={q} onClick={() => { setInput(q); setTimeout(send, 100); }} className="text-[11px] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300 transition">{q}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
