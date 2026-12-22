/** True when the page runs inside a frame. A browser that refuses the question is itself in a foreign frame. */
export function isEmbedded(win) {
  try {
    return win.self !== win.top;
  } catch {
    return true;
  }
}
