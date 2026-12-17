import type { Reference } from "./references";

export default function Reading({ source }: { source: Reference }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      {source.publisher} · {source.title} ↗
    </a>
  );
}
