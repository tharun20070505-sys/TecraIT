import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import s from "@/app/learn/study.module.css";

let stopActive: (() => void) | undefined;

const preference = "tecra-narrator";
let selected = "";
function voices() {
  return (
    window.speechSynthesis
      ?.getVoices()
      .filter((v) => /^en([-_]|$)/i.test(v.lang)) ?? []
  );
}
export function VoicePicker() {
  const [options, setOptions] = useState<SpeechSynthesisVoice[]>([]);
  const [value, setValue] = useState("");
  useEffect(() => {
    function refresh() {
      const list = voices();
      setOptions(list);
      try {
        selected = localStorage.getItem(preference) ?? selected;
      } catch {}
      setValue(list.some((v) => v.voiceURI === selected) ? selected : "");
    }
    const frame = requestAnimationFrame(refresh);
    window.speechSynthesis?.addEventListener("voiceschanged", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.speechSynthesis?.removeEventListener("voiceschanged", refresh);
    };
  }, []);
  return (
    <label className="flex flex-wrap items-center gap-3 my-4 text-sm font-semibold">
      <Volume2 size={18} aria-hidden /> Narrator
      <select
        style={{
          background: "#202733",
          color: "white",
          maxWidth: "100%",
          padding: "10px",
          borderRadius: 10,
        }}
        value={value}
        onChange={(e) => {
          stopActive?.();
          stopActive = undefined;
          selected = e.target.value;
          setValue(selected);
          try {
            localStorage.setItem(preference, selected);
          } catch {}
        }}
      >
        <option value="">Sweet · gentle pace</option>
        {options.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} ({v.lang})
          </option>
        ))}
      </select>
    </label>
  );
}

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
    const list = voices();
    const custom = list.find((v) => v.voiceURI === selected);
    const gentle =
      list.find((v) =>
        /Aria|Samantha|Jenny|Ava|Sonia|Serena|Neerja|Zira|Google UK English Female/i.test(
          v.name,
        ),
      ) ??
      list.find((v) => /Natural|Enhanced|Premium/i.test(v.name)) ??
      list.find((v) => /^en[-_]US$/i.test(v.lang)) ??
      list[0];
    speech.voice = custom ?? gentle ?? null;
    speech.lang = speech.voice?.lang ?? "en-US";
    speech.rate = custom ? 0.95 : 0.86;
    speech.pitch = custom ? 1 : 1.08;
    speech.volume = custom ? 1 : 0.88;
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
