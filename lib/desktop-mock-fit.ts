export const DESKTOP_MOCK_WIDTH = 1072;

export function desktopMockFit(
  containerWidth: number,
  contentHeight: number,
  layoutWidth: number,
): { scale: number; height: number } {
  const scale = Math.min(1, containerWidth / layoutWidth);
  return { scale, height: contentHeight * scale };
}

export function desktopFitScript(layoutWidth: number): string {
  return `(function(s){var o=s.parentNode,i=s.previousElementSibling,k=Math.min(1,o.clientWidth/${layoutWidth});i.style.transform="scale("+k+")";o.style.height=i.offsetHeight*k+"px"})(document.currentScript)`;
}
