let cachedSoftwareWebGL: boolean | null = null;
let cachedMobileOrTabletGPU: boolean | null = null;

/**
 * Probes WebGL renderer strings at most once per page load so component mounts
 * never repeatedly create/destroy throwaway WebGL contexts (which can evict
 * active contexts on mobile/tablet Chromium GPUs).
 */
export function isSoftwareWebGL(): boolean {
  if (cachedSoftwareWebGL !== null) return cachedSoftwareWebGL;
  if (typeof document === 'undefined') {
    cachedSoftwareWebGL = false;
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedSoftwareWebGL = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    cachedSoftwareWebGL = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareWebGL;
  } catch {
    cachedSoftwareWebGL = true;
    return true;
  }
}

/**
 * Detects mobile/tablet GPUs (Android tablets, iPad, phones) where MSAA framebuffers
 * and ultra-high DPR render targets frequently trigger WebGL context eviction.
 */
export function isMobileOrTabletGPU(): boolean {
  if (cachedMobileOrTabletGPU !== null) return cachedMobileOrTabletGPU;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    cachedMobileOrTabletGPU = false;
    return false;
  }

  const ua = navigator.userAgent || '';
  const hasTouch = navigator.maxTouchPoints > 0;
  const isMobileUA = /Android|iPhone|iPad|iPod|Tablet|Silk|Kindle|Mobile/i.test(ua);
  const isIPadOS = /Macintosh/i.test(ua) && hasTouch;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

  cachedMobileOrTabletGPU = isMobileUA || isIPadOS || (hasTouch && isCoarsePointer);
  return cachedMobileOrTabletGPU;
}

export function applyFullscreenCanvasStyle(canvas: HTMLCanvasElement): void {
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.outline = 'none';
}
