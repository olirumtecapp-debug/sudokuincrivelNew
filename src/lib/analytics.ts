const ENDPOINT = "https://projetoij.lovable.app/api/public/track";
const PROJECT = "sudoku";

const lastSent = new Map<string, number>();

function shouldTrack() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return false;
  if (host.startsWith("id-preview--")) return false;
  return true;
}

export function trackPageView(path: string) {
  if (!shouldTrack()) return;

  const now = Date.now();
  const previous = lastSent.get(path);
  if (previous && now - previous < 1000) return;
  lastSent.set(path, now);

  fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      project: PROJECT,
      event_type: "page_view",
      path,
    }),
  }).catch(() => {});
}
