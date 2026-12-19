import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface BackToTopButtonProps {
  label: string;
  hidden?: boolean;
}

export const BackToTopButton: React.FC<BackToTopButtonProps> = ({
  label,
  hidden = false,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (hidden || !visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={label}
      className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 w-11 h-11 inline-flex items-center justify-center bg-[#303840] hover:bg-[#15191D] text-white border border-white/15 shadow-[0_8px_24px_rgba(21,25,29,0.28)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15191D] focus-visible:ring-offset-2"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
