import { useState, useEffect } from 'react';

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // 768px se kam screen width ko hum Mobile maanenge (Standard Tablet/Mobile Breakpoint)
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    
    setIsMobile(mediaQuery.matches);

    const handler = (event) => {
      setIsMobile(event.matches);
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return isMobile;
}