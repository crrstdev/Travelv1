/**
 * Global client-side media protection helper.
 * Prevents direct drag-and-drop, image context menus, and accidental navigation
 * to raw image/SVG asset URLs while preserving all normal navigation links,
 * WhatsApp booking buttons, CTA controls, and internal card links.
 */

const DIRECT_IMAGE_URL_PATTERN = /\.(png|jpe?g|webp|avif|svg|gif|ico)(?:[?#].*)?$/i;

function isProtectedImageTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.tagName === 'IMG' || target.tagName === 'PICTURE') return true;
  if (target.closest('.protected-media, .protected-brand-mark')) return true;
  return false;
}

export function installImageProtection(): () => void {
  const onDragStart = (event: DragEvent) => {
    if (isProtectedImageTarget(event.target)) {
      event.preventDefault();
    }
  };

  const onContextMenu = (event: MouseEvent) => {
    if (isProtectedImageTarget(event.target)) {
      event.preventDefault();
    }
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const rawHref = anchor.getAttribute('href') || '';
    if (
      anchor.hasAttribute('download') &&
      DIRECT_IMAGE_URL_PATTERN.test(rawHref)
    ) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (DIRECT_IMAGE_URL_PATTERN.test(rawHref)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onSelectStart = (event: Event) => {
    if (isProtectedImageTarget(event.target)) {
      event.preventDefault();
    }
  };

  // Ensure any image nodes already present or injected later cannot be dragged
  const markNonDraggable = (root: ParentNode) => {
    root.querySelectorAll('img').forEach((img) => {
      if (img.getAttribute('draggable') !== 'false') {
        img.setAttribute('draggable', 'false');
      }
    });
  };

  markNonDraggable(document);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLImageElement) {
          node.setAttribute('draggable', 'false');
        } else if (node instanceof Element) {
          markNonDraggable(node);
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  document.addEventListener('dragstart', onDragStart, true);
  document.addEventListener('contextmenu', onContextMenu, true);
  document.addEventListener('click', onClickCapture, true);
  document.addEventListener('selectstart', onSelectStart, true);

  return () => {
    observer.disconnect();
    document.removeEventListener('dragstart', onDragStart, true);
    document.removeEventListener('contextmenu', onContextMenu, true);
    document.removeEventListener('click', onClickCapture, true);
    document.removeEventListener('selectstart', onSelectStart, true);
  };
}
