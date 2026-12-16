"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const toggleVisibility = () => {
      if (animationFrameRef.current !== null) return;
      animationFrameRef.current = window.requestAnimationFrame(() => {
        const nextVisible = window.scrollY > 350;
        if (nextVisible !== visibleRef.current) {
          visibleRef.current = nextVisible;
          setVisible(nextVisible);
        }
        animationFrameRef.current = null;
      });
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="tecra-back-to-top fixed z-40 flex size-12 items-center justify-center rounded-full bg-[#151515] text-orange-300 border border-gold/50 shadow-xl hover:bg-[#a7430c] hover:text-white transition-colors duration-200 focus-dark"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
