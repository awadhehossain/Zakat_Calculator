let context: AudioContext | undefined

/** One soft bell tone, made on the device. There is no music. */
export function chime(pitch = 528, volume = 0.05) {
  try {
    context ??= new AudioContext()
    void context.resume()
    const now = context.currentTime
    for (const [ratio, part] of [[1, 1], [2.01, 0.35], [2.99, 0.12]] as const) {
      const tone = context.createOscillator()
      const gain = context.createGain()
      tone.frequency.value = pitch * ratio
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(volume * part, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4)
      tone.connect(gain).connect(context.destination)
      tone.start(now)
      tone.stop(now + 2.5)
    }
  } catch {
    // A device without sound stays silent.
  }
}
