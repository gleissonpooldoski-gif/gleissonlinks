import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startVisiblePolling } from "./visible-polling";

describe("economical UI polling", () => {
  let stop: (() => void) | undefined;
  let visibility: DocumentVisibilityState;

  beforeEach(() => {
    vi.useFakeTimers();
    visibility = "visible";
    vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
  });
  afterEach(() => {
    stop?.();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps the visible refresh interval at 30 seconds", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    stop = startVisiblePolling(refresh, 30_000);
    await vi.advanceTimersByTimeAsync(29_999);
    expect(refresh).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it("makes zero background reads and refreshes immediately when visible again", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    stop = startVisiblePolling(refresh, 30_000);
    visibility = "hidden";
    await vi.advanceTimersByTimeAsync(120_000);
    window.dispatchEvent(new Event("focus"));
    expect(refresh).not.toHaveBeenCalled();
    visibility = "visible";
    document.dispatchEvent(new Event("visibilitychange"));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("coalesces focus, visibility and timer events while a read is pending", async () => {
    let finish: (() => void) | undefined;
    const refresh = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    stop = startVisiblePolling(refresh, 30_000);
    window.dispatchEvent(new Event("focus"));
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(refresh).toHaveBeenCalledTimes(1);
    finish?.();
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(2);
    finish?.();
  });

  it("stops all refreshes on unmount", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    stop = startVisiblePolling(refresh, 30_000);
    stop();
    window.dispatchEvent(new Event("focus"));
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("recovers after a failed read", async () => {
    const refresh = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    stop = startVisiblePolling(refresh, 30_000);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});