// Keeps the phone screen on during a paced session, where the browser supports it.
let lock = null;

export async function keepScreenOn() {
  try {
    lock = await navigator.wakeLock?.request("screen");
  } catch {
    lock = null; // not supported or denied: the session still works
  }
}

export function releaseScreen() {
  lock?.release().catch(() => {});
  lock = null;
}
