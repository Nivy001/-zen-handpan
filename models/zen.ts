// 禅意手碟旋律生成器类型定义

export interface MelodyEvent {
    note: string      // 音符名称，如 "D4"
    time: number      // 开始时间（秒）
    duration: number  // 持续时间（秒）
    velocity: number  // 力度 (0-1)
}

export interface ZenOptions {
    volume: number      // 主音量 (0-1)
    reverb: number      // 混响程度 (0-1)
    bpm: number         // 速度 (40-120)
    mode: 'manual' | 'auto'  // 模式：手动或自动
}

export interface KurdExtendedNote {
    name: string
    octave: number
    displayName: string
    isDing: boolean
    isBottom: boolean
    isPentatonic: boolean  // 是否属于五声音阶
}

// Kurd Extended 10+6+1 调式音符定义
// D/ (F) (G) A A# C D E F G A A# C (D) (E) (F) (G)
export const KURD_EXTENDED_NOTES: KurdExtendedNote[] = [
    { name: 'D', octave: 3, displayName: 'D3', isDing: true, isBottom: false, isPentatonic: true },
    { name: 'F', octave: 3, displayName: '(F3)', isDing: false, isBottom: true, isPentatonic: true },
    { name: 'G', octave: 3, displayName: '(G3)', isDing: false, isBottom: true, isPentatonic: true },
    { name: 'A', octave: 3, displayName: 'A3', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'A#', octave: 3, displayName: 'A#3', isDing: false, isBottom: false, isPentatonic: false },
    { name: 'C', octave: 4, displayName: 'C4', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'D', octave: 4, displayName: 'D4', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'E', octave: 4, displayName: 'E4', isDing: false, isBottom: false, isPentatonic: false },
    { name: 'F', octave: 4, displayName: 'F4', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'G', octave: 4, displayName: 'G4', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'A', octave: 4, displayName: 'A4', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'A#', octave: 4, displayName: 'A#4', isDing: false, isBottom: false, isPentatonic: false },
    { name: 'C', octave: 5, displayName: 'C5', isDing: false, isBottom: false, isPentatonic: true },
    { name: 'D', octave: 5, displayName: '(D5)', isDing: false, isBottom: true, isPentatonic: true },
    { name: 'E', octave: 5, displayName: '(E5)', isDing: false, isBottom: true, isPentatonic: false },
    { name: 'F', octave: 5, displayName: '(F5)', isDing: false, isBottom: true, isPentatonic: true },
    { name: 'G', octave: 5, displayName: '(G5)', isDing: false, isBottom: true, isPentatonic: true },
]

// 五声音阶音符 (D minor pentatonic) - 用于禅意旋律
export const PENTATONIC_SCALE = ['D3', 'F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5']

// 音符在手碟上的角度位置 (用于可视化)
export const NOTE_ANGLES: Record<string, number> = {
    'D3': 0,        // Ding - 中心
    'A3': 0,        // 12点钟方向
    'A#3': 30,      // 1点钟
    'C4': 60,       // 2点钟
    'D4': 90,       // 3点钟
    'E4': 120,      // 4点钟
    'F4': 150,      // 5点钟
    'G4': 180,      // 6点钟
    'A4': 210,      // 7点钟
    'A#4': 240,     // 8点钟
    'C5': 270,      // 9点钟
    'F3': 300,      // 10点钟
    'G3': 330,      // 11点钟
}

// 底部音符位置
export const BOTTOM_NOTE_ANGLES: Record<string, number> = {
    'D5': 0,
    'E5': 60,
    'F5': 120,
    'G5': 180,
}
