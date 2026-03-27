<template>
    <div class="zen-handpan">
        <div class="handpan-container" :class="{ 'is-playing': isPlaying }">
            <!-- 手碟主体 -->
            <div class="handpan-body" @mousedown="onDingClick" @touchstart="onDingClick">
                <!-- Ding - 中心音 -->
                <div class="ding-zone" :class="{ active: activeNote === 'D3' }" @mousedown.stop="playNote('D3')"
                    @touchstart.stop="playNote('D3')">
                    <span class="note-label">D3</span>
                    <div class="ripple" v-if="activeNote === 'D3'"></div>
                </div>

                <!-- 顶部音符 - 环形排列 -->
                <div class="notes-ring">
                    <div v-for="(note, index) in topNotes" :key="note.displayName" class="note-field"
                        :style="getNoteStyle(index, topNotes.length, false)"
                        :class="{ active: activeNote === note.displayName.replace(/[()]/g, '') }"
                        @mousedown.stop="playNote(note.displayName.replace(/[()]/g, ''))"
                        @touchstart.stop="playNote(note.displayName.replace(/[()]/g, ''))">
                        <span class="note-label">{{ note.displayName }}</span>
                        <div class="ripple"
                            v-if="activeNote === note.displayName.replace(/[()]/g, '')"></div>
                    </div>
                </div>

                <!-- 底部音符 -->
                <div class="bottom-notes" v-if="showBottomNotes">
                    <div v-for="(note, index) in bottomNotes" :key="note.displayName" class="note-field bottom"
                        :style="getNoteStyle(index, bottomNotes.length, true)"
                        :class="{ active: activeNote === note.displayName.replace(/[()]/g, '') }"
                        @mousedown.stop="playNote(note.displayName.replace(/[()]/g, ''))"
                        @touchstart.stop="playNote(note.displayName.replace(/[()]/g, ''))">
                        <span class="note-label">{{ note.displayName }}</span>
                    </div>
                </div>
            </div>

            <!-- 音频启动提示 -->
            <div v-if="!audioStarted" class="audio-hint" @click="initAudio">
                <span>点击启动音频</span>
            </div>
        </div>

        <!-- 当前播放的调式信息 -->
        <div class="scale-info">
            <h3>Kurd Extended 10+6+1</h3>
            <p class="notes-list">D/ (F) (G) A A# C D E F G A A# C (D) (E) (F) (G)</p>
        </div>
    </div>
</template>

<script lang="ts">
import Vue from 'vue'
import { KURD_EXTENDED_NOTES, KurdExtendedNote } from '@/models/zen'
import { initZenPlayer, playNoteByName, resumeAudioContext } from '@/domain/zen-player'

export default Vue.extend({
    name: 'ZenHandpan',
    props: {
        isPlaying: {
            type: Boolean,
            default: false
        },
        highlightedNote: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            audioStarted: false,
            activeNote: null as string | null,
            activeTimeouts: [] as number[]
        }
    },
    computed: {
        // 顶部音符（非底部，非Ding）
        topNotes(): KurdExtendedNote[] {
            return KURD_EXTENDED_NOTES.filter(n => !n.isBottom && !n.isDing)
        },
        // 底部音符
        bottomNotes(): KurdExtendedNote[] {
            return KURD_EXTENDED_NOTES.filter(n => n.isBottom)
        },
        // 是否显示底部音符
        showBottomNotes(): boolean {
            return this.bottomNotes.length > 0
        }
    },
    watch: {
        highlightedNote: {
            immediate: true,
            handler(note: string | null) {
                if (note) {
                    this.activateNote(note)
                }
            }
        }
    },
    methods: {
        initAudio() {
            initZenPlayer()
            resumeAudioContext()
            this.audioStarted = true
        },
        onDingClick(event: Event) {
            event.preventDefault()
            if (!this.audioStarted) {
                this.initAudio()
            }
        },
        playNote(noteName: string) {
            if (!this.audioStarted) {
                this.initAudio()
            }

            // 发送事件给父组件
            this.$emit('note-play', noteName)

            // 播放音符
            playNoteByName(noteName, 0.8)

            // 激活视觉效果
            this.activateNote(noteName)
        },
        activateNote(noteName: string) {
            this.activeNote = noteName

            // 清除之前的超时
            this.activeTimeouts.forEach(id => clearTimeout(id))
            this.activeTimeouts = []

            // 300ms 后移除激活状态
            const timeoutId = window.setTimeout(() => {
                if (this.activeNote === noteName) {
                    this.activeNote = null
                }
            }, 300)
            this.activeTimeouts.push(timeoutId)
        },
        // 计算音符在环形中的位置
        getNoteStyle(index: number, total: number, isBottom: boolean): object {
            // 顶部音符从 -90 度（12点钟）开始，顺时针排列
            // 底部音符分布在底部半圆
            const angle = isBottom
                ? (180 / (total + 1)) * (index + 1)
                : (360 / total) * index - 90

            const radius = isBottom ? 120 : 140 // 像素
            const radian = (angle * Math.PI) / 180

            return {
                left: `calc(50% + ${Math.cos(radian) * radius}px)`,
                top: `calc(50% + ${Math.sin(radian) * radius}px)`,
                transform: 'translate(-50%, -50%)'
            }
        }
    }
})
</script>

<style scoped>
.zen-handpan {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.handpan-container {
    position: relative;
    width: 400px;
    height: 400px;
}

.handpan-body {
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at 30% 30%, #8a8a8a, #4a4a4a 50%, #2a2a2a);
    border-radius: 50%;
    position: relative;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), inset 0 -10px 30px rgba(0, 0, 0, 0.3);
    cursor: pointer;
    overflow: visible;
}

/* Ding - 中心 */
.ding-zone {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 80px;
    height: 80px;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle at 30% 30%, #c0c0c0, #707070);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3), inset 0 2px 5px rgba(255, 255, 255, 0.2);
    cursor: pointer;
    transition: all 0.1s ease;
    z-index: 10;
}

.ding-zone:hover {
    background: radial-gradient(circle at 30% 30%, #d0d0d0, #808080);
    transform: translate(-50%, -50%) scale(1.05);
}

.ding-zone.active {
    background: radial-gradient(circle at 30% 30%, #e8e8e8, #a0a0a0);
    box-shadow: 0 0 30px rgba(255, 255, 255, 0.5), inset 0 2px 5px rgba(255, 255, 255, 0.3);
}

/* 音符区域 */
.note-field {
    position: absolute;
    width: 55px;
    height: 55px;
    background: radial-gradient(circle at 30% 30%, #9a9a9a, #5a5a5a);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3), inset 0 1px 3px rgba(255, 255, 255, 0.15);
    cursor: pointer;
    transition: all 0.1s ease;
    z-index: 5;
}

.note-field:hover {
    background: radial-gradient(circle at 30% 30%, #ababab, #6a6a6a);
    transform: translate(-50%, -50%) scale(1.1) !important;
}

.note-field.active {
    background: radial-gradient(circle at 30% 30%, #c0c0c0, #808080);
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.4), inset 0 1px 3px rgba(255, 255, 255, 0.3);
}

/* 底部音符样式 */
.note-field.bottom {
    width: 45px;
    height: 45px;
    background: radial-gradient(circle at 30% 30%, #6a6a6a, #3a3a3a);
}

.note-field.bottom .note-label {
    font-size: 11px;
    color: #aaa;
}

/* 音符标签 */
.note-label {
    font-size: 13px;
    font-weight: 600;
    color: #f0f0f0;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    pointer-events: none;
}

.ding-zone .note-label {
    font-size: 16px;
}

/* 水波纹效果 */
.ripple {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    animation: ripple-effect 0.4s ease-out;
    pointer-events: none;
}

@keyframes ripple-effect {
    0% {
        transform: scale(1);
        opacity: 0.8;
    }

    100% {
        transform: scale(2);
        opacity: 0;
    }
}

/* 音频启动提示 */
.audio-hint {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 15px 30px;
    border-radius: 30px;
    font-size: 16px;
    cursor: pointer;
    z-index: 100;
    transition: all 0.3s ease;
}

.audio-hint:hover {
    background: rgba(0, 0, 0, 0.9);
    transform: translate(-50%, -50%) scale(1.05);
}

/* 调式信息 */
.scale-info {
    text-align: center;
    color: #666;
}

.scale-info h3 {
    margin: 0 0 8px 0;
    font-size: 18px;
    color: #444;
}

.scale-info .notes-list {
    margin: 0;
    font-size: 14px;
    font-family: monospace;
    color: #888;
}

/* 响应式 */
@media (max-width: 480px) {
    .handpan-container {
        width: 300px;
        height: 300px;
    }

    .ding-zone {
        width: 60px;
        height: 60px;
    }

    .note-field {
        width: 40px;
        height: 40px;
    }

    .note-field.bottom {
        width: 35px;
        height: 35px;
    }

    .note-label {
        font-size: 11px;
    }

    .ding-zone .note-label {
        font-size: 14px;
    }
}
</style>
