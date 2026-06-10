import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('cookies_accepted');
    if (!accepted) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem('cookies_accepted', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto bg-gray-900 text-white rounded-2xl shadow-2xl flex items-start gap-4 p-5 sm:items-center">
        <p className="text-sm leading-relaxed flex-1">
          We use cookies to improve your experience. By using our site, you accept our use of cookies.
          <a href="/terms" className="text-primary ml-1 underline hover:no-underline">Learn more</a>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={accept}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors whitespace-nowrap">
            Accept
          </button>
          <button onClick={() => setVisible(false)}
            className="text-gray-400 hover:text-white transition-colors p-1">
            <FiX size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
