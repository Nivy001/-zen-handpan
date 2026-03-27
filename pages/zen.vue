<template>
    <div class="zen-page">
        <div class="zen-container">
            <header class="zen-header">
                <h1>禅意手碟旋律生成器</h1>
                <p class="subtitle">Zen Handpan Melody Generator</p>
            </header>

            <main class="zen-main">
                <ZenHandpan :is-playing="isPlaying" :highlighted-note="currentNote" @note-play="onNotePlay" />

                <ZenControls :mode.sync="mode" :volume.sync="volume" :reverb.sync="reverb" :bpm.sync="bpm"
                    :is-playing="isPlaying" :can-play="canPlay" @mode-change="onModeChange"
                    @volume-change="onVolumeChange" @reverb-change="onReverbChange" @bpm-change="onBpmChange"
                    @toggle-play="togglePlay" @stop="stop" @generate-new="generateNewMelody" />
            </main>

            <footer class="zen-footer">
                <nuxt-link to="/" class="back-link">← 返回手碟大师</nuxt-link>
            </footer>
        </div>

        <!-- 背景装饰 -->
        <div class="bg-decoration">
            <div class="circle circle-1"></div>
            <div class="circle circle-2"></div>
            <div class="circle circle-3"></div>
        </div>
    </div>
</template>

<script lang="ts">
import Vue from 'vue'
import ZenHandpan from '@/components/zen-handpan.vue'
import ZenControls from '@/components/zen-controls.vue'
import {
    initZenPlayer,
    setVolume,
    setReverbLevel,
    playNoteByName,
    resumeAudioContext
} from '@/domain/zen-player'
import {
    generateZenMelody,
    playMelody,
    MelodyEvent
} from '@/domain/zen-melody'

export default Vue.extend({
    name: 'ZenPage',
    components: {
        ZenHandpan,
        ZenControls
    },
    data() {
        return {
            mode: 'manual' as 'manual' | 'auto',
            volume: 0.8,
            reverb: 0.5,
            bpm: 60,
            isPlaying: false,
            currentNote: null as string | null,
            currentMelody: [] as MelodyEvent[],
            cancelPlayback: null as (() => void) | null,
            audioInitialized: false
        }
    },
    computed: {
        canPlay(): boolean {
            return this.audioInitialized || process.client
        }
    },
    mounted() {
        // 初始化音频播放器
        if (process.client) {
            initZenPlayer()
            this.audioInitialized = true

            // 设置初始值
            setVolume(this.volume)
            setReverbLevel(this.reverb)
        }
    },
    beforeDestroy() {
        this.stop()
    },
    methods: {
        onNotePlay(noteName: string) {
            // 确保音频上下文已启动
            if (!this.audioInitialized) {
                initZenPlayer()
                resumeAudioContext()
                this.audioInitialized = true
            }

            this.currentNote = noteName

            // 300ms 后清除当前音符高亮
            setTimeout(() => {
                if (this.currentNote === noteName) {
                    this.currentNote = null
                }
            }, 300)
        },

        onModeChange(mode: 'manual' | 'auto') {
            if (mode === 'manual') {
                this.stop()
            }
        },

        onVolumeChange(volume: number) {
            this.volume = volume
            setVolume(volume)
        },

        onReverbChange(reverb: number) {
            this.reverb = reverb
            setReverbLevel(reverb)
        },

        onBpmChange(bpm: number) {
            this.bpm = bpm
            // 如果正在播放，重新生成旋律
            if (this.isPlaying) {
                this.generateNewMelody()
            }
        },

        togglePlay() {
            if (this.isPlaying) {
                this.pause()
            } else {
                this.play()
            }
        },

        play() {
            if (!this.audioInitialized) {
                initZenPlayer()
                resumeAudioContext()
                this.audioInitialized = true
            }

            this.isPlaying = true

            // 如果没有当前旋律，生成一个新的
            if (this.currentMelody.length === 0) {
                this.generateNewMelody()
            } else {
                // 重新播放当前旋律
                this.startPlayback()
            }
        },

        pause() {
            this.isPlaying = false
            if (this.cancelPlayback) {
                this.cancelPlayback()
                this.cancelPlayback = null
            }
        },

        stop() {
            this.isPlaying = false
            this.currentNote = null
            if (this.cancelPlayback) {
                this.cancelPlayback()
                this.cancelPlayback = null
            }
        },

        generateNewMelody() {
            // 停止当前播放
            if (this.cancelPlayback) {
                this.cancelPlayback()
                this.cancelPlayback = null
            }

            // 生成新旋律
            this.currentMelody = generateZenMelody({
                bpm: this.bpm,
                bars: 8,
                density: 0.6,
                restProbability: 0.3,
                variationLevel: 0.4
            })

            // 如果正在播放，立即开始新旋律
            if (this.isPlaying) {
                this.startPlayback()
            }
        },

        startPlayback() {
            // 清除之前的播放
            if (this.cancelPlayback) {
                this.cancelPlayback()
            }

            // 播放旋律
            this.cancelPlayback = playMelody(
                this.currentMelody,
                (note, velocity) => {
                    this.currentNote = note
                    playNoteByName(note, velocity)

                    // 自动清除高亮
                    setTimeout(() => {
                        if (this.currentNote === note) {
                            this.currentNote = null
                        }
                    }, 200)
                },
                () => {
                    // 播放完成，循环
                    if (this.isPlaying) {
                        this.startPlayback()
                    }
                }
            )
        }
    }
})
</script>

<style scoped>
.zen-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
}

.zen-container {
    position: relative;
    z-index: 1;
    max-width: 500px;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 30px;
}

/* 头部 */
.zen-header {
    text-align: center;
}

.zen-header h1 {
    margin: 0 0 8px 0;
    font-size: 28px;
    font-weight: 300;
    color: #2c3e50;
    letter-spacing: 2px;
}

.zen-header .subtitle {
    margin: 0;
    font-size: 14px;
    color: #95a5a6;
    font-weight: 300;
    letter-spacing: 1px;
}

/* 主体 */
.zen-main {
    display: flex;
    flex-direction: column;
    gap: 30px;
}

/* 底部 */
.zen-footer {
    text-align: center;
}

.back-link {
    color: #7f8c8d;
    text-decoration: none;
    font-size: 14px;
    transition: color 0.3s ease;
}

.back-link:hover {
    color: #4a90d9;
}

/* 背景装饰 */
.bg-decoration {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    overflow: hidden;
}

.circle {
    position: absolute;
    border-radius: 50%;
    opacity: 0.05;
}

.circle-1 {
    width: 600px;
    height: 600px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    top: -200px;
    right: -200px;
    animation: float 20s ease-in-out infinite;
}

.circle-2 {
    width: 400px;
    height: 400px;
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    bottom: -100px;
    left: -100px;
    animation: float 15s ease-in-out infinite reverse;
}

.circle-3 {
    width: 300px;
    height: 300px;
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation: pulse 10s ease-in-out infinite;
}

@keyframes float {

    0%,
    100% {
        transform: translate(0, 0);
    }

    50% {
        transform: translate(30px, -30px);
    }
}

@keyframes pulse {

    0%,
    100% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0.03;
    }

    50% {
        transform: translate(-50%, -50%) scale(1.1);
        opacity: 0.06;
    }
}

/* 响应式 */
@media (max-width: 480px) {
    .zen-page {
        padding: 20px 16px;
    }

    .zen-header h1 {
        font-size: 22px;
    }

    .zen-header .subtitle {
        font-size: 12px;
    }
}
</style>
