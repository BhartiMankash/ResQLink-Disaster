import { createContext, useContext, useState } from "react";

const translations = {
  en: {
    dashboard: "Dashboard", liveMap: "Live Map", aiPrediction: "AI Prediction", reports: "Reports",
    shelters: "Shelters", volunteers: "Volunteers", resources: "Resources", heatmap: "Heatmap",
    analytics: "Analytics", coordination: "NGO Coordination", chat: "AI Assistant",
    welcome: "Welcome back", logout: "Logout", search: "Search...", notifications: "Notifications",
    activeAlerts: "Active Alerts", affectedAreas: "Affected Areas", ngosOnline: "NGOs Online",
    reliefRequests: "Relief Requests", sendAlert: "Send Emergency Alert", generateReport: "Generate Report",
    downloadPDF: "Download PDF", viewAll: "View all", noResults: "No results found",
    submit: "Submit", cancel: "Cancel", close: "Close", save: "Save", delete: "Delete",
    edit: "Edit", add: "Add New", status: "Status", priority: "Priority", action: "Action",
    name: "Name", email: "Email", phone: "Phone", location: "Location", date: "Date",
    high: "High", medium: "Medium", low: "Low", critical: "Critical",
    signedIn: "Signed in as", emergency: "Emergency", safe: "Safe Zone",
    askAI: "Ask AI anything about disasters...", aiResponse: "AI Assistant",
    totalShelters: "Total Shelters", available: "Available", occupancy: "Occupancy",
    food: "Food", water: "Water", medicine: "Medicine", blankets: "Blankets",
    registered: "Registered", active: "Active", onMission: "On Mission",
    language: "Language", english: "English", hindi: "Hindi", tamil: "Tamil",
  },
  hi: {
    dashboard: "डैशबोर्ड", liveMap: "लाइव मैप", aiPrediction: "AI भविष्यवाणी", reports: "रिपोर्ट",
    shelters: "आश्रय", volunteers: "स्वयंसेवक", resources: "संसाधन", heatmap: "हीटमैप",
    analytics: "एनालिटिक्स", coordination: "NGO समन्वय", chat: "AI सहायक",
    welcome: "वापसी पर स्वागत", logout: "लॉगआउट", search: "खोजें...", notifications: "सूचनाएं",
    activeAlerts: "सक्रिय अलर्ट", affectedAreas: "प्रभावित क्षेत्र", ngosOnline: "NGO ऑनलाइन",
    reliefRequests: "राहत अनुरोध", sendAlert: "आपातकालीन अलर्ट भेजें", generateReport: "रिपोर्ट बनाएं",
    downloadPDF: "PDF डाउनलोड", viewAll: "सभी देखें", noResults: "कोई परिणाम नहीं",
    submit: "जमा करें", cancel: "रद्द करें", close: "बंद करें", save: "सहेजें", delete: "हटाएं",
    edit: "संपादित करें", add: "नया जोड़ें", status: "स्थिति", priority: "प्राथमिकता", action: "कार्य",
    name: "नाम", email: "ईमेल", phone: "फोन", location: "स्थान", date: "तिथि",
    high: "उच्च", medium: "मध्यम", low: "निम्न", critical: "गंभीर",
    signedIn: "में लॉग इन", emergency: "आपातकाल", safe: "सुरक्षित क्षेत्र",
    askAI: "AI से आपदा के बारे में कुछ भी पूछें...", aiResponse: "AI सहायक",
    totalShelters: "कुल आश्रय", available: "उपलब्ध", occupancy: "कब्जा",
    food: "भोजन", water: "पानी", medicine: "दवा", blankets: "कंबल",
    registered: "पंजीकृत", active: "सक्रिय", onMission: "मिशन पर",
    language: "भाषा", english: "अंग्रेजी", hindi: "हिंदी", tamil: "तमिल",
  },
  ta: {
    dashboard: "டாஷ்போர்டு", liveMap: "நேரடி வரைபடம்", aiPrediction: "AI கணிப்பு", reports: "அறிக்கைகள்",
    shelters: "தங்குமிடம்", volunteers: "தன்னார்வலர்கள்", resources: "வளங்கள்", heatmap: "வெப்ப வரைபடம்",
    analytics: "பகுப்பாய்வு", coordination: "NGO ஒருங்கிணைப்பு", chat: "AI உதவியாளர்",
    welcome: "மீண்டும் வரவேற்கிறோம்", logout: "வெளியேறு", search: "தேடு...", notifications: "அறிவிப்புகள்",
    activeAlerts: "செயலில் எச்சரிக்கை", affectedAreas: "பாதிக்கப்பட்ட பகுதிகள்", ngosOnline: "NGO ஆன்லைன்",
    reliefRequests: "நிவாரண கோரிக்கைகள்", sendAlert: "அவசர எச்சரிக்கை அனுப்பு", generateReport: "அறிக்கை உருவாக்கு",
    downloadPDF: "PDF பதிவிறக்கம்", viewAll: "அனைத்தையும் காண", noResults: "முடிவுகள் இல்லை",
    submit: "சமர்ப்பி", cancel: "ரத்து செய்", close: "மூடு", save: "சேமி", delete: "நீக்கு",
    edit: "திருத்து", add: "புதியது சேர்", status: "நிலை", priority: "முன்னுரிமை", action: "செயல்",
    name: "பெயர்", email: "மின்னஞ்சல்", phone: "தொலைபேசி", location: "இடம்", date: "தேதி",
    high: "உயர்", medium: "நடுத்தரம்", low: "குறைவு", critical: "முக்கியமான",
    signedIn: "உள்நுழைந்தது", emergency: "அவசரம்", safe: "பாதுகாப்பான பகுதி",
    askAI: "AI இடம் பேரிடர் பற்றி எதையும் கேளுங்கள்...", aiResponse: "AI உதவியாளர்",
    totalShelters: "மொத்த தங்குமிடம்", available: "கிடைக்கும்", occupancy: "குடியிருப்பு",
    food: "உணவு", water: "தண்ணீர்", medicine: "மருந்து", blankets: "போர்வைகள்",
    registered: "பதிவு செய்யப்பட்டது", active: "செயலில்", onMission: "பணியில்",
    language: "மொழி", english: "ஆங்கிலம்", hindi: "இந்தி", tamil: "தமிழ்",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("resqlink_lang") || "en");

  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
