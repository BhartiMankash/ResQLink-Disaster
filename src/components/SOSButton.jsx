import { useState } from "react";

export default function SOSButton() {
  const [pressed, setPressed] = useState(false);
  const [countdown, setCountdown] = useState(null);

  const handlePress = () => {
    if (pressed) return;
    setPressed(true);
    let count = 3;
    setCountdown(count);
    const timer = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(timer);
        setCountdown(null);
        setPressed(false);
        alert("SOS Alert sent to all nearby responders!");
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={handlePress}
        className={`relative w-20 h-20 rounded-full font-extrabold text-white text-lg shadow-2xl transition-all duration-300 ${
          pressed
            ? "bg-red-700 scale-110 animate-pulse shadow-red-500/50"
            : "bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 hover:scale-105 shadow-red-500/30"
        }`}
      >
        {countdown !== null ? countdown : "SOS"}
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3 text-red-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </span>
      </button>
      {!pressed && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 hover:opacity-100 transition pointer-events-none">
          Emergency SOS
        </div>
      )}
    </div>
  );
}
