import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import s from "@/app/learn/study.module.css";

let stopActive: (() => void) | undefined;

export default function Listen({
  text,
  label = "Listen",
}: {
  text: string;
  label?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(
    () => () => {
      if (current.current) {
        stopActive = undefined;
        current.current = null;
        window.speechSynthesis.cancel();
      }
    },
    [],
  );
  function toggle() {
    if (current.current) {
      stopActive?.();
      stopActive = undefined;
      return;
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setError(true);
      return;
    }
    stopActive?.();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.voice =
      window.speechSynthesis
        .getVoices()
        .find((v) => v.lang.replace("_", "-").toLowerCase() === "en-us") ??
      null;
    speech.rate = 0.9;
    speech.onend = () => {
      if (current.current === speech) {
        stopActive = undefined;
        current.current = null;
        setPlaying(false);
      }
    };
    speech.onerror = () => {
      if (current.current === speech) {
        stopActive = undefined;
        current.current = null;
        setPlaying(false);
        setError(true);
      }
    };
    setError(false);
    stopActive = () => {
      current.current = null;
      window.speechSynthesis.cancel();
      setPlaying(false);
    };
    current.current = speech;
    setPlaying(true);
    window.speechSynthesis.speak(speech);
  }
  return (
    <div style={{ marginTop: 12 }}>
      <button type="button" className={s.alt} onClick={toggle}>
        <Volume2 size={17} style={{ display: "inline" }} />{" "}
        {playing ? "Stop audio" : label}
      </button>
      {error && (
        <p role="status">
          Audio unavailable. Enable an English voice on your device.
        </p>
      )}
    </div>
  );
}
