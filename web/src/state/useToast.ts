import { useCallback, useEffect, useRef, useState } from "react";

export function useToast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const remainRef = useRef(0);
  const startRef = useRef(0);
  const hoveredRef = useRef(false);

  const pause = useCallback(() => {
    if (timerRef.current === null) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
    remainRef.current = Math.max(800, remainRef.current - (Date.now() - startRef.current));
  }, []);

  const schedule = useCallback((ms: number) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    remainRef.current = ms;
    startRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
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
      if (document.hidden) pause();
      else if (remainRef.current > 0 && !hoveredRef.current) schedule(remainRef.current);
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [pause, schedule]);

  const onMouseEnter = useCallback(() => {
    pause();
    if (remainRef.current > 0) hoveredRef.current = true;
  }, [pause]);

  const onMouseLeave = useCallback(() => {
    if (hoveredRef.current && remainRef.current > 0) {
      hoveredRef.current = false;
      schedule(remainRef.current);
    }
  }, [schedule]);

  return { message, visible, showToast, onMouseEnter, onMouseLeave };
}
