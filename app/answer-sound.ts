import { useEffect, useRef, useState } from "react";

export function useAnswerSound() {
  const [enabled, setEnabled] = useState(true);
  const context = useRef<AudioContext | null>(null);
  useEffect(() => {
    try {
      setEnabled(localStorage.getItem("educasist.sound") !== "off");
    } catch {}
    return () => {
      if (context.current) void context.current.close().catch(() => {});
      context.current = null;
    };
  }, []);
  function toggle() {
    setEnabled(!enabled);
    try {
      localStorage.setItem("educasist.sound", enabled ? "off" : "on");
    } catch {}
  }
  // Unlock audio on the button gesture, but play only after the server grades it.
  function prepare() {
    if (!enabled) return;
    try {
      context.current ??= new AudioContext();
      void context.current.resume().catch(() => {});
    } catch {}
  }
  function play(correct: boolean) {
    const ctx = context.current;
    if (!enabled || ctx?.state !== "running") return;
    const notes = correct ? [523.25, 783.99] : [311.13, 233.08];
    notes.forEach((frequency, i) => {
      const oscillator = ctx.createOscillator(),
        gain = ctx.createGain(),
        start = ctx.currentTime + i * 0.105;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + 0.16);
    });
  }
  return { enabled, toggle, prepare, play };
}
