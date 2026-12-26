/** Names of programs that draw WebGL with the processor, which is far too slow for a moving scene */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i

/** True when the device has a real graphics chip with WebGL2 and is not saving data. */
export function can3D() {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !SOFTWARE.test(chip)
  } catch {
    return false
  }
}
