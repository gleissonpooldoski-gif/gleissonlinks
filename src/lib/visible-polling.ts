/** UI-only polling: no background reads and no overlapping refresh requests. */
export function startVisiblePolling(
  refresh: () => void | Promise<unknown>,
  intervalMs: number,
): () => void {
  let stopped = false;
  let pending = false;
  const run = async () => {
    if (stopped || pending || document.visibilityState !== "visible") return;
    pending = true;
    try {
      await refresh();
    } catch {
      // Preserve the last snapshot; the next visible interval can recover.
    } finally {
      pending = false;
    }
  };
  const timer = window.setInterval(() => void run(), intervalMs);
  const onVisible = () => void run();
  window.addEventListener("focus", onVisible);
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    stopped = true;
    window.clearInterval(timer);
    window.removeEventListener("focus", onVisible);
    document.removeEventListener("visibilitychange", onVisible);
  };
}