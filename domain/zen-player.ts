// 禅意手碟音频播放器 - 带混响效果

import * as DATA from '../data'
import { flatToSharp } from '../music'

let audioctx: AudioContext | null = null
let convolver: ConvolverNode | null = null
let reverbGain: GainNode | null = null
let dryGain: GainNode | null = null
let masterGain: GainNode | null = null
let isInitialized = false

// 创建混响脉冲响应
function createReverbImpulse(duration: number, decay: number): AudioBuffer {
    if (!audioctx) throw new Error('AudioContext not initialized')

    const sampleRate = audioctx.sampleRate
    const length = sampleRate * duration
    const impulse = audioctx.createBuffer(2, length, sampleRate)

    for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel)
        for (let i = 0; i < length; i++) {
            // 使用指数衰减的白噪声模拟混响
            const decayFactor = Math.pow(1 - i / length, decay)
            data[i] = (Math.random() * 2 - 1) * decayFactor
        }
    }
    return impulse
}

// 初始化音频上下文和效果链
export function initZenPlayer(): void {
    if (isInitialized || !process.client) return

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContext) {
        console.warn('Web Audio API not supported')
        return
    }

    audioctx = new AudioContext()

    // 创建效果节点
    convolver = audioctx.createConvolver()
    reverbGain = audioctx.createGain()
    dryGain = audioctx.createGain()
    masterGain = audioctx.createGain()

    // 创建混响脉冲响应 (3秒长度，衰减系数2.0)
    convolver.buffer = createReverbImpulse(3.0, 2.0)

    // 设置默认混响量 (50%)
    reverbGain.gain.value = 0.5
    dryGain.gain.value = 0.5

    // 设置默认主音量
    masterGain.gain.value = 0.8

    // 连接效果链:
    // 音源 -> dryGain -> masterGain -> 输出
    //      -> convolver -> reverbGain ->
    dryGain.connect(masterGain)
    convolver.connect(reverbGain)
    reverbGain.connect(masterGain)
    masterGain.connect(audioctx.destination)

    isInitialized = true
}

// 设置混响程度 (0-1)
export function setReverbLevel(level: number): void {
    if (!reverbGain || !dryGain) return
    // level 0 = 干声, level 1 = 全混响
    reverbGain.gain.value = level
    dryGain.gain.value = 1 - level * 0.5
}

// 设置主音量 (0-1)
export function setVolume(volume: number): void {
    if (!masterGain) return
    masterGain.gain.value = Math.max(0, Math.min(1, volume))
}

// 获取样本缓冲区
export function getSampleBuffer(noteName: string, octave: number, bankIndex: number = 0): AudioBuffer | null {
    const nameSharp = flatToSharp(noteName)
    const noteKey = nameSharp + octave
    return DATA.samplesBanks[bankIndex]?.buffer[noteKey] || null
}

// 播放音符（带混响）
export function playNoteWithReverb(
    noteName: string,
    octave: number,
    volume: number = 0.8,
    bankIndex: number = 0
): void {
    if (!audioctx || !dryGain) {
        initZenPlayer()
    }

    if (!audioctx || !dryGain) return

    // 恢复音频上下文（应对自动播放策略）
    if (audioctx.state === 'suspended') {
        audioctx.resume()
    }

    const buffer = getSampleBuffer(noteName, octave, bankIndex)
    if (!buffer) {
        console.warn(`Sample not found for ${noteName}${octave}`)
        return
    }

    // 创建音源
    const source = audioctx.createBufferSource()
    source.buffer = buffer

    // 创建音量控制节点
    const noteGain = audioctx.createGain()
    noteGain.gain.value = volume

    // 连接: source -> noteGain -> 干声/混响
    source.connect(noteGain)
    noteGain.connect(dryGain)
    noteGain.connect(convolver!)

    source.start(0)
}

// 播放特定音符（通过完整名称如 "D4"）
export function playNoteByName(fullNoteName: string, volume: number = 0.8): void {
    // 解析音符名称，如 "D4", "A#3", "F5"
    const match = fullNoteName.match(/^([A-G]#?)(\d+)$/)
    if (!match) {
        console.warn(`Invalid note name: ${fullNoteName}`)
        return
    }

    const [, noteName, octaveStr] = match
    const octave = parseInt(octaveStr, 10)
    playNoteWithReverb(noteName, octave, volume)
}

// 停止所有音频（通过暂停音频上下文）
export function stopAll(): void {
    if (!audioctx) return
    audioctx.suspend()
    setTimeout(() => {
        audioctx?.resume()
    }, 100)
}

// 检查音频上下文状态
export function isAudioReady(): boolean {
    return isInitialized && audioctx?.state === 'running'
}

// 恢复音频上下文（用户交互后调用）
export async function resumeAudioContext(): Promise<void> {
    if (audioctx?.state === 'suspended') {
        await audioctx.resume()
    }
}

// 获取音频上下文当前时间
export function getCurrentTime(): number {
    return audioctx?.currentTime || 0
}
