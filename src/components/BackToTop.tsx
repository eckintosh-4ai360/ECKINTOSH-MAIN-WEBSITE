import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  const scrollToHero = () => {
    const element = document.querySelector('#hero');
    if (element) {
      element.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <button
      type="button"
      onClick={scrollToHero}
      aria-label="Back to top"
      className="fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:text-blue-700"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};
