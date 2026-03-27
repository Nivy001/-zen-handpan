<template>
    <div class="zen-controls">
        <!-- 模式切换 -->
        <div class="mode-selector">
            <button class="mode-btn" :class="{ active: mode === 'manual' }" @click="setMode('manual')">
                <span class="icon">✋</span>
                <span class="label">手动模式</span>
            </button>
            <button class="mode-btn" :class="{ active: mode === 'auto' }" @click="setMode('auto')">
                <span class="icon">🎵</span>
                <span class="label">自动模式</span>
            </button>
        </div>

        <!-- 控制滑块 -->
        <div class="sliders">
            <div class="slider-group">
                <label>
                    <span>音量</span>
                    <span class="value">{{ Math.round(volume * 100) }}%</span>
                </label>
                <input type="range" min="0" max="1" step="0.01" v-model.number="localVolume" @input="updateVolume" />
            </div>

            <div class="slider-group">
                <label>
                    <span>混响</span>
                    <span class="value">{{ Math.round(reverb * 100) }}%</span>
                </label>
                <input type="range" min="0" max="1" step="0.01" v-model.number="localReverb" @input="updateReverb" />
                <div class="slider-hint">增加空间感和氛围</div>
            </div>

            <div class="slider-group" v-if="mode === 'auto'">
                <label>
                    <span>速度</span>
                    <span class="value">{{ bpm }} BPM</span>
                </label>
                <input type="range" min="40" max="100" step="5" v-model.number="localBpm" @input="updateBpm" />
                <div class="slider-hint">慢 ○━━━━━━━━━━━━━○ 快</div>
            </div>
        </div>

        <!-- 播放控制 -->
        <div class="playback-controls" v-if="mode === 'auto'">
            <button class="control-btn play" :class="{ playing: isPlaying }" @click="togglePlay" :disabled="!canPlay">
                <span class="icon">{{ isPlaying ? '⏸' : '▶' }}</span>
                <span class="label">{{ isPlaying ? '暂停' : '播放' }}</span>
            </button>

            <button class="control-btn stop" @click="stop" :disabled="!isPlaying">
                <span class="icon">⏹</span>
                <span class="label">停止</span>
            </button>

            <button class="control-btn random" @click="generateNew" :disabled="isPlaying">
                <span class="icon">🎲</span>
                <span class="label">新旋律</span>
            </button>
        </div>

        <!-- 手动模式提示 -->
        <div class="manual-hint" v-if="mode === 'manual'">
            <p>点击手碟上的音符来演奏</p>
            <p class="sub-hint">感受 Kurd 调式的禅意之美</p>
        </div>

        <!-- 自动模式状态 -->
        <div class="auto-status" v-if="mode === 'auto' && isPlaying">
            <span class="pulse"></span>
            <span>正在生成禅意旋律...</span>
        </div>
    </div>
</template>

<script lang="ts">
import Vue from 'vue'

export default Vue.extend({
    name: 'ZenControls',
    props: {
        mode: {
            type: String,
            default: 'manual'
        },
        volume: {
            type: Number,
            default: 0.8
        },
        reverb: {
            type: Number,
            default: 0.5
        },
        bpm: {
            type: Number,
            default: 60
        },
        isPlaying: {
            type: Boolean,
            default: false
        },
        canPlay: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            localVolume: this.volume,
            localReverb: this.reverb,
            localBpm: this.bpm
        }
    },
    watch: {
        volume(newVal) {
            this.localVolume = newVal
        },
        reverb(newVal) {
            this.localReverb = newVal
        },
        bpm(newVal) {
            this.localBpm = newVal
        }
    },
    methods: {
        setMode(mode: 'manual' | 'auto') {
            this.$emit('update:mode', mode)
            this.$emit('mode-change', mode)
        },
        updateVolume() {
            this.$emit('update:volume', this.localVolume)
            this.$emit('volume-change', this.localVolume)
        },
        updateReverb() {
            this.$emit('update:reverb', this.localReverb)
            this.$emit('reverb-change', this.localReverb)
        },
        updateBpm() {
            this.$emit('update:bpm', this.localBpm)
            this.$emit('bpm-change', this.localBpm)
        },
        togglePlay() {
            this.$emit('toggle-play')
        },
        stop() {
            this.$emit('stop')
        },
        generateNew() {
            this.$emit('generate-new')
        }
    }
})
</script>

<style scoped>
.zen-controls {
    background: rgba(255, 255, 255, 0.9);
    border-radius: 20px;
    padding: 24px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    backdrop-filter: blur(10px);
}

/* 模式选择器 */
.mode-selector {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
}

.mode-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 20px;
    border: 2px solid #e0e0e0;
    border-radius: 12px;
    background: white;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 15px;
    color: #666;
}

.mode-btn:hover {
    border-color: #c0c0c0;
    background: #fafafa;
}

.mode-btn.active {
    border-color: #4a90d9;
    background: #f0f7ff;
    color: #4a90d9;
}

.mode-btn .icon {
    font-size: 18px;
}

/* 滑块组 */
.sliders {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 24px;
}

.slider-group label {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 14px;
    color: #555;
    font-weight: 500;
}

.slider-group .value {
    color: #888;
    font-family: monospace;
}

.slider-group input[type="range"] {
    width: 100%;
    height: 8px;
    border-radius: 4px;
    background: #e0e0e0;
    outline: none;
    -webkit-appearance: none;
    appearance: none;
}

.slider-group input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #4a90d9;
    cursor: pointer;
    box-shadow: 0 2px 6px rgba(74, 144, 217, 0.4);
    transition: all 0.2s ease;
}

.slider-group input[type="range"]::-webkit-slider-thumb:hover {
    transform: scale(1.1);
    box-shadow: 0 4px 10px rgba(74, 144, 217, 0.5);
}

.slider-group input[type="range"]::-moz-range-thumb {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #4a90d9;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 6px rgba(74, 144, 217, 0.4);
}

.slider-hint {
    font-size: 12px;
    color: #aaa;
    margin-top: 4px;
    text-align: center;
}

/* 播放控制 */
.playback-controls {
    display: flex;
    gap: 12px;
}

.control-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 16px;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 14px;
}

.control-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.control-btn .icon {
    font-size: 24px;
}

.control-btn .label {
    font-size: 12px;
}

.control-btn.play {
    background: #4a90d9;
    color: white;
}

.control-btn.play:hover:not(:disabled) {
    background: #3a80c9;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(74, 144, 217, 0.4);
}

.control-btn.play.playing {
    background: #e74c3c;
}

.control-btn.stop {
    background: #95a5a6;
    color: white;
}

.control-btn.stop:hover:not(:disabled) {
    background: #7f8c8d;
    transform: translateY(-2px);
}

.control-btn.random {
    background: #27ae60;
    color: white;
}

.control-btn.random:hover:not(:disabled) {
    background: #229954;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4);
}

/* 手动模式提示 */
.manual-hint {
    text-align: center;
    padding: 24px;
    background: #f8f9fa;
    border-radius: 12px;
    color: #666;
}

.manual-hint p {
    margin: 0;
    font-size: 16px;
}

.manual-hint .sub-hint {
    margin-top: 8px;
    font-size: 13px;
    color: #999;
}

/* 自动模式状态 */
.auto-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 16px;
    padding: 12px;
    background: #f0f7ff;
    border-radius: 10px;
    color: #4a90d9;
    font-size: 14px;
}

.pulse {
    width: 10px;
    height: 10px;
    background: #4a90d9;
    border-radius: 50%;
    animation: pulse-animation 1.5s ease-in-out infinite;
}

@keyframes pulse-animation {

    0%,
    100% {
        opacity: 1;
        transform: scale(1);
    }

    50% {
        opacity: 0.5;
        transform: scale(1.2);
    }
}

/* 响应式 */
@media (max-width: 480px) {
    .zen-controls {
        padding: 16px;
    }

    .mode-btn {
        padding: 12px 16px;
        font-size: 14px;
    }

    .control-btn {
        padding: 12px;
    }
}
</style>
