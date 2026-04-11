"use client"

/**
 * Sound Manager for Battle Game
 * Uses Web Audio API for low-latency game sounds
 */

type SoundType = 
  | "attack"
  | "critical"
  | "damage"
  | "victory"
  | "defeat"
  | "mint"
  | "levelUp"
  | "buttonClick"
  | "cardSelect"
  | "turnChange"

class SoundManager {
  private audioContext: AudioContext | null = null
  private sounds: Map<SoundType, AudioBuffer> = new Map()
  private enabled: boolean = true
  private volume: number = 0.5
  private initialized: boolean = false

  constructor() {
    if (typeof window !== "undefined") {
      // Initialize on first user interaction
      const initAudio = () => {
        if (!this.initialized) {
          this.initialize()
          document.removeEventListener("click", initAudio)
          document.removeEventListener("keydown", initAudio)
        }
      }
      document.addEventListener("click", initAudio, { once: true })
      document.addEventListener("keydown", initAudio, { once: true })
    }
  }

  private async initialize() {
    if (this.initialized) return
    
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      this.initialized = true
      
      // Pre-generate sounds
      await this.generateSounds()
    } catch (error) {
      console.warn("Audio not supported:", error)
    }
  }

  private async generateSounds() {
    if (!this.audioContext) return

    // Generate synthesized sounds
    this.sounds.set("attack", this.generateSound("attack"))
    this.sounds.set("critical", this.generateSound("critical"))
    this.sounds.set("damage", this.generateSound("damage"))
    this.sounds.set("victory", this.generateSound("victory"))
    this.sounds.set("defeat", this.generateSound("defeat"))
    this.sounds.set("mint", this.generateSound("mint"))
    this.sounds.set("levelUp", this.generateSound("levelUp"))
    this.sounds.set("buttonClick", this.generateSound("buttonClick"))
    this.sounds.set("cardSelect", this.generateSound("cardSelect"))
    this.sounds.set("turnChange", this.generateSound("turnChange"))
  }

  private generateSound(type: SoundType): AudioBuffer {
    if (!this.audioContext) throw new Error("Audio context not initialized")

    const sampleRate = this.audioContext.sampleRate
    let duration: number
    let buffer: AudioBuffer
    let data: Float32Array

    switch (type) {
      case "attack":
        duration = 0.2
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Sharp attack sound - rising frequency sweep
          const freq = 200 + (1000 * t * 5)
          data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 10) * 0.5
        }
        break

      case "critical":
        duration = 0.4
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Epic critical hit - multiple harmonics
          const freq1 = 300 + (800 * Math.sin(t * 20))
          const freq2 = 600 + (400 * Math.sin(t * 30))
          data[i] = (Math.sin(2 * Math.PI * freq1 * t) * 0.4 + 
                     Math.sin(2 * Math.PI * freq2 * t) * 0.3) * 
                    Math.exp(-t * 5) * 0.6
        }
        break

      case "damage":
        duration = 0.15
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Impact sound - noise burst
          data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 20) * 0.4
        }
        break

      case "victory":
        duration = 1.0
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Triumphant fanfare
          const note1 = 440 * Math.pow(2, (t < 0.25 ? 0 : t < 0.5 ? 4 : t < 0.75 ? 7 : 12) / 12)
          data[i] = Math.sin(2 * Math.PI * note1 * t) * 
                    Math.min(1, (duration - t) * 4) * 0.3
        }
        break

      case "defeat":
        duration = 0.8
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Sad descending tone
          const freq = 400 * Math.pow(0.5, t)
          data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2) * 0.3
        }
        break

      case "mint":
        duration = 0.6
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Magical sparkle sound
          const freq = 800 + 400 * Math.sin(t * 50)
          data[i] = Math.sin(2 * Math.PI * freq * t) * 
                    Math.exp(-t * 3) * 
                    (1 + 0.5 * Math.sin(t * 100)) * 0.25
        }
        break

      case "levelUp":
        duration = 0.8
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          // Rising arpeggio
          const noteIndex = Math.floor(t * 8) % 4
          const notes = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6
          const freq = notes[noteIndex]
          data[i] = Math.sin(2 * Math.PI * freq * t) * 
                    Math.exp(-(t % 0.2) * 10) * 0.3
        }
        break

      case "buttonClick":
        duration = 0.05
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          data[i] = Math.sin(2 * Math.PI * 1000 * t) * Math.exp(-t * 100) * 0.2
        }
        break

      case "cardSelect":
        duration = 0.1
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          data[i] = Math.sin(2 * Math.PI * 600 * t) * Math.exp(-t * 30) * 0.15
        }
        break

      case "turnChange":
        duration = 0.3
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          const t = i / sampleRate
          const freq = t < 0.15 ? 400 : 600
          data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 8) * 0.2
        }
        break

      default:
        duration = 0.1
        buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate)
        data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) {
          data[i] = 0
        }
    }

    return buffer
  }

  play(sound: SoundType) {
    if (!this.enabled || !this.audioContext || !this.initialized) return

    const buffer = this.sounds.get(sound)
    if (!buffer) return

    try {
      const source = this.audioContext.createBufferSource()
      const gainNode = this.audioContext.createGain()
      
      source.buffer = buffer
      gainNode.gain.value = this.volume
      
      source.connect(gainNode)
      gainNode.connect(this.audioContext.destination)
      
      source.start(0)
    } catch (error) {
      // Ignore audio errors
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume))
  }

  isEnabled() {
    return this.enabled
  }

  getVolume() {
    return this.volume
  }
}

// Singleton instance
export const soundManager = typeof window !== "undefined" ? new SoundManager() : null

// Hook for React components
export function useSound() {
  return {
    play: (sound: SoundType) => soundManager?.play(sound),
    setEnabled: (enabled: boolean) => soundManager?.setEnabled(enabled),
    setVolume: (volume: number) => soundManager?.setVolume(volume),
    isEnabled: () => soundManager?.isEnabled() ?? false,
    getVolume: () => soundManager?.getVolume() ?? 0.5,
  }
}
