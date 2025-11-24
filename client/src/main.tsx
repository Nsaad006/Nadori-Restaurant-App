import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Add meta tags to head
document.title = "Gourmét - Restaurant QR Ordering System";

// Add description meta tag
const descriptionMeta = document.createElement('meta');
descriptionMeta.name = "description";
descriptionMeta.content = "Experience fine dining with our seamless QR code ordering system.";
document.head.appendChild(descriptionMeta);

// Add favicon
const favicon = document.createElement('link');
favicon.rel = "icon";
favicon.href = "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🍽️</text></svg>";
document.head.appendChild(favicon);

// Add Google Fonts
const fontLink = document.createElement('link');
fontLink.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Cormorant+Garamond:wght@400;500;600&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

createRoot(document.getElementById("root")!).render(<App />);
