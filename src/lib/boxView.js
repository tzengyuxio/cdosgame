// Which entries get the 3D box viewer, from media metadata alone (no image
// reads), so the catalogue index and BoxViewer.astro agree. A face counts as
// scanned when a media item maps it via box_faces (region or strip) or a
// whole file of kind `box-<face>` exists. See docs/media.md (立體盒裝檢視).
const FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'];

export function boxStatus(media = []) {
  const has = f => media.some(m => m.box_faces?.[f] || m.kind === `box-${f}`);
  const own = Object.fromEntries(FACES.map(f => [f, has(f)]));
  const spine = media.some(m => m.kind === 'box-spine');
  if (!(own.front && own.back && (spine || (own.left && own.right)))) return null;
  return FACES.every(f => own[f]) ? 'complete' : 'partial';
}
