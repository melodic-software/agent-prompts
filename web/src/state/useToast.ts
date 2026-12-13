import { useCallback, useEffect, useRef, useState } from "react";

export function useToast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const remainRef = useRef(0);
  const startRef = useRef(0);
  const hoveredRef = useRef(false);

  const schedule = useCallback((ms: number) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    remainRef.current = ms;
    startRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      remainRef.current = 0;
    }, ms);
  }, []);

  const showToast = useCallback(
    (msg: string) => {
      setMessage(msg);
      setVisible(true);
      const words = msg.trim().split(/\s+/).length;
      schedule(Math.max(2200, Math.min(5200, words * 320 + 1200)));
    },
    [schedule],
  );

  useEffect(() => {
    function onVisibility() {
      if (document.hidden && remainRef.current > 0) {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        remainRef.current = Math.max(800, remainRef.current - (Date.now() - startRef.current));
      } else if (!document.hidden && remainRef.current > 0 && !hoveredRef.current) {
        schedule(remainRef.current);
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [schedule]);

  const onMouseEnter = useCallback(() => {
    if (remainRef.current > 0) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      remainRef.current = Math.max(800, remainRef.current - (Date.now() - startRef.current));
      hoveredRef.current = true;
    }
  }, []);

  const onMouseLeave = useCallback(() => {
    if (hoveredRef.current && remainRef.current > 0) {
      hoveredRef.current = false;
      schedule(remainRef.current);
    }
  }, [schedule]);

  return { message, visible, showToast, onMouseEnter, onMouseLeave };
}
