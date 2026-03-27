// 禅意旋律生成器 - 创建冥想般的舒缓旋律

import { MelodyEvent, PENTATONIC_SCALE, KURD_EXTENDED_NOTES } from '@/models/zen'

// 禅意旋律配置
interface MelodyConfig {
    bpm: number
    bars: number
    density: number      // 音符密度 (0-1)，越低越稀疏
    restProbability: number // 休止符概率
    variationLevel: number  // 变化程度 (0-1)
}

// 默认配置
const DEFAULT_CONFIG: MelodyConfig = {
    bpm: 60,
    bars: 8,
    density: 0.6,
    restProbability: 0.3,
    variationLevel: 0.4
}

// 加权随机选择
function weightedRandom<T>(items: T[], weights: number[]): T {
    const totalWeight = weights.reduce((a, b) => a + b, 0)
    let random = Math.random() * totalWeight

    for (let i = 0; i < items.length; i++) {
        random -= weights[i]
        if (random <= 0) {
            return items[i]
        }
    }
    return items[items.length - 1]
}

// 音符权重 - 五声音阶音符权重更高
function getNoteWeights(notes: string[]): number[] {
    return notes.map(note => {
        // 检查是否是五声音阶音符
        const isPentatonic = PENTATONIC_SCALE.some(pn => note.startsWith(pn))
        return isPentatonic ? 3 : 1
    })
}

// 生成动机（短小的音乐短语）
function generateMotif(
    availableNotes: string[],
    beats: number,
    config: MelodyConfig
): { note: string; duration: number }[] {
    const motif: { note: string; duration: number }[] = []
    let remainingBeats = beats

    const noteWeights = getNoteWeights(availableNotes)

    while (remainingBeats > 0) {
        // 决定是否添加休止符
        if (Math.random() < config.restProbability) {
            const restDuration = Math.random() < 0.5 ? 0.5 : 1
            motif.push({ note: 'rest', duration: Math.min(restDuration, remainingBeats) })
            remainingBeats -= restDuration
            continue
        }

        // 选择音符时值
        const durations = [0.5, 1, 1.5, 2]
        const durationWeights = [2, 4, 2, 1]  // 偏好四分音符
        const duration = weightedRandom(durations, durationWeights)

        if (duration > remainingBeats) {
            motif.push({ note: 'rest', duration: remainingBeats })
            break
        }

        // 选择音符
        const note = weightedRandom(availableNotes, noteWeights)
        motif.push({ note, duration })
        remainingBeats -= duration
    }

    return motif
}

// 对动机进行变奏
function varyMotif(
    motif: { note: string; duration: number }[],
    availableNotes: string[],
    variationLevel: number
): { note: string; duration: number }[] {
    const noteWeights = getNoteWeights(availableNotes)

    return motif.map(event => {
        // 保持休止符
        if (event.note === 'rest') return event

        // 随机变化音符
        if (Math.random() < variationLevel) {
            const newNote = weightedRandom(availableNotes, noteWeights)
            return { ...event, note: newNote }
        }

        // 随机微调节奏
        if (Math.random() < variationLevel * 0.5) {
            const durations = [0.5, 1, 1.5]
            const newDuration = weightedRandom(durations, [1, 2, 1])
            return { ...event, duration: newDuration }
        }

        return event
    })
}

// 生成完整的禅意旋律
export function generateZenMelody(config: Partial<MelodyConfig> = {}): MelodyEvent[] {
    const fullConfig = { ...DEFAULT_CONFIG, ...config }
    const { bpm, bars, variationLevel } = fullConfig

    // 计算总时长
    const beatsPerBar = 4
    const secondsPerBeat = 60 / bpm
    const totalBeats = bars * beatsPerBar

    // 获取可用音符（排除底部音符和 Ding，用于旋律）
    const availableNotes = KURD_EXTENDED_NOTES
        .filter(n => !n.isBottom && !n.isDing)
        .map(n => n.displayName.replace(/[()]/g, ''))

    // 生成 2 小节的种子动机
    const seedMotif = generateMotif(availableNotes, beatsPerBar * 2, fullConfig)

    const melody: MelodyEvent[] = []
    let currentTime = 0

    // 重复和变奏种子动机
    const repetitions = bars / 2
    for (let i = 0; i < repetitions; i++) {
        // 交替使用原始动机和变奏
        const motifToUse = i % 2 === 0
            ? seedMotif
            : varyMotif(seedMotif, availableNotes, variationLevel)

        for (const event of motifToUse) {
            if (event.note !== 'rest') {
                // 添加力度变化 - 模拟人手的自然演奏
                const baseVelocity = 0.6 + Math.random() * 0.3
                // 第一个音符稍强，形成乐句感
                const velocity = melody.length === 0 || event.duration >= 1
                    ? Math.min(1, baseVelocity + 0.1)
                    : baseVelocity

                melody.push({
                    note: event.note,
                    time: currentTime,
                    duration: event.duration * secondsPerBeat,
                    velocity
                })
            }
            currentTime += event.duration * secondsPerBeat
        }
    }

    return melody
}

// 生成更自由的即兴旋律
export function generateImprovisation(config: Partial<MelodyConfig> = {}): MelodyEvent[] {
    const fullConfig = { ...DEFAULT_CONFIG, ...config, density: 0.4 }
    const { bpm, bars } = fullConfig

    const beatsPerBar = 4
    const secondsPerBeat = 60 / bpm
    const totalBeats = bars * beatsPerBar

    // 使用五声音阶音符为主
    const pentatonicNotes = PENTATONIC_SCALE.filter(n => {
        const octave = parseInt(n.slice(-1))
        return octave >= 3 && octave <= 5
    })

    const melody: MelodyEvent[] = []
    let currentTime = 0

    // 添加一些长音的铺垫
    const longNoteIndices = [0, beatsPerBar * 2, beatsPerBar * 4]

    for (let beat = 0; beat < totalBeats; beat++) {
        const isLongNoteBeat = longNoteIndices.some(idx => Math.abs(idx - beat) < 0.5)

        if (isLongNoteBeat && Math.random() < 0.7) {
            // 长音
            const note = pentatonicNotes[Math.floor(Math.random() * pentatonicNotes.length)]
            const duration = 2 + Math.random() * 2  // 2-4 拍

            melody.push({
                note,
                time: currentTime,
                duration: duration * secondsPerBeat,
                velocity: 0.5 + Math.random() * 0.2
            })

            currentTime += duration * secondsPerBeat
            beat += duration - 1
        } else if (Math.random() < fullConfig.density) {
            // 短装饰音
            const note = pentatonicNotes[Math.floor(Math.random() * pentatonicNotes.length)]
            const duration = Math.random() < 0.5 ? 0.5 : 1

            melody.push({
                note,
                time: currentTime,
                duration: duration * secondsPerBeat,
                velocity: 0.4 + Math.random() * 0.2
            })

            currentTime += duration * secondsPerBeat
        } else {
            // 休止
            currentTime += 0.5 * secondsPerBeat
            beat += 0.5
        }
    }

    return melody
}

// 生成单音冥想（持续的单一音符，模拟颂钵效果）
export function generateMeditationTone(note: string = 'D3', duration: number = 60): MelodyEvent[] {
    return [{
        note,
        time: 0,
        duration,
        velocity: 0.6
    }]
}

// 播放旋律（返回可用于取消的函数）
export function playMelody(
    melody: MelodyEvent[],
    playNote: (note: string, velocity: number) => void,
    onComplete?: () => void
): () => void {
    const startTime = Date.now()
    const timeouts: number[] = []

    melody.forEach(event => {
        const timeoutId = window.setTimeout(() => {
            playNote(event.note, event.velocity)
        }, event.time * 1000)
        timeouts.push(timeoutId)
    })

    // 完成回调
    if (onComplete) {
        const lastEvent = melody[melody.length - 1]
        if (lastEvent) {
            const completeTimeout = window.setTimeout(() => {
                onComplete()
            }, (lastEvent.time + lastEvent.duration) * 1000)
            timeouts.push(completeTimeout)
        }
    }

    // 返回取消函数
    return () => {
        timeouts.forEach(id => clearTimeout(id))
    }
}
