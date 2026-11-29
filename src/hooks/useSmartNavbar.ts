'use client';

import { useEffect, useRef, useState } from 'react';
import { NAVBAR_SCROLL_CONFIG } from '@/constants/navigation';

interface SmartNavbarState {
  isVisible: boolean;
  isScrolled: boolean;
}

export function useSmartNavbar(
  resetKey?: string,
  forceVisible = false
): SmartNavbarState {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setIsVisible(true);
    setIsScrolled(window.scrollY > NAVBAR_SCROLL_CONFIG.TOP_VISIBILITY_THRESHOLD_PX);
  }, [resetKey]);

  useEffect(() => {
    function updateNavbarVisibility() {
      const currentScrollY = Math.max(window.scrollY, 0);
      const scrollDiff = currentScrollY - lastScrollYRef.current;

      setIsScrolled(
        currentScrollY > NAVBAR_SCROLL_CONFIG.TOP_VISIBILITY_THRESHOLD_PX
      );

      if (
        currentScrollY <= NAVBAR_SCROLL_CONFIG.TOP_VISIBILITY_THRESHOLD_PX ||
        forceVisible
      ) {
        setIsVisible(true);
        lastScrollYRef.current = currentScrollY;
      } else if (Math.abs(scrollDiff) >= NAVBAR_SCROLL_CONFIG.SCROLL_DIRECTION_DELTA_PX) {
        setIsVisible(scrollDiff < 0);
        lastScrollYRef.current = currentScrollY;
      }

      tickingRef.current = false;
    }

    function handleScroll() {
      if (!tickingRef.current) {
        window.requestAnimationFrame(updateNavbarVisibility);
        tickingRef.current = true;
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [forceVisible]);

  return {
    isVisible: forceVisible ? true : isVisible,
    isScrolled,
  };
}