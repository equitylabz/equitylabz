/** Opens a print window holding a copy of one element with the page's styles. Returns false when the browser blocks it. */
export async function printNode(node: HTMLElement, title: string) {
  const popup = window.open("", "_blank", "width=900,height=1000");
  if (!popup) return false;
  popup.document.title = title;
  document.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => popup.document.head.appendChild(n.cloneNode(true)));
  const style = popup.document.createElement("style");
  style.textContent = "body { margin: 0; padding: 24px; background: white; } body > * { max-width: 760px; margin: 0 auto; break-inside: avoid; } @media print { body { padding: 0; } }";
  popup.document.head.appendChild(style);
  popup.document.documentElement.className = "";
  popup.document.body.appendChild(node.cloneNode(true));
  await Promise.all(Array.from(popup.document.images).map((image) => image.decode().catch(() => undefined)));
  await popup.document.fonts.ready;
  popup.focus();
  popup.print();
  return true;
}
