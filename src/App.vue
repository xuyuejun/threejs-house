<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Fullscreen, Leaf, Minimize, Moon, Mouse, Music2, Pause, Play, Rotate3d, RotateCcw,
  Snowflake, Sparkles, Sun,
} from '@lucide/vue'
import { createCourtyard } from './scenes/khrushchyovka'

const canvas = ref<HTMLCanvasElement>()
const greeting = ref<HTMLElement>()
const soundtrack = ref<HTMLAudioElement>()
const musicPlaying = ref(false)
const musicError = ref(false)
const musicUrl = import.meta.env.BASE_URL + '失真回忆.mp3'
const night = ref(true)
const winter = ref(true)
const rotating = ref(false)
const fullscreen = ref(false)
const failed = ref(false)
const canFullscreen = document.fullscreenEnabled
let courtyard: ReturnType<typeof createCourtyard> | undefined
let musicRequested = false

async function playMusic() {
  const audio = soundtrack.value
  if (!audio) return
  musicRequested = true
  musicError.value = false
  try {
    audio.volume = .32
    await audio.play()
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return
    musicError.value = true
  }
}

function toggleMusic() {
  if (soundtrack.value?.paused) void playMusic()
  else soundtrack.value?.pause()
}

function reset() {
  rotating.value = false
  courtyard?.reset()
}

async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}

function syncFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement)
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  try {
    courtyard = createCourtyard(canvas.value!, greeting.value!, () => { rotating.value = false })
  } catch (error) {
    failed.value = true
    console.error(error)
  }
})

watch(night, value => courtyard?.setNight(value))
watch(winter, value => courtyard?.setWinter(value))
watch(rotating, value => courtyard?.setRotating(value))

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  soundtrack.value?.pause()
  courtyard?.dispose()
})
</script>

<template>
  <main :class="{ daylight: !night, summer: !winter }" @click.once="!musicRequested && playMusic()">
    <audio ref="soundtrack" :src="musicUrl" preload="none" loop
      @play="musicPlaying = true" @pause="musicPlaying = false" />
    <canvas ref="canvas" aria-label="温馨的小家 · Уютный домик" />
    <header ref="greeting">
      <div class="scene-label" lang="ru"><Sparkles :size="18" />Уютный домик</div>
      <h1>温馨的小家</h1>
      <div class="greeting">
        <p>新年快乐！<br />愿我们的友谊温暖每个冬天。</p>
        <p lang="ru">
          С Новым годом!<br />Пусть наша дружба согревает нас каждую зиму.
          <span class="friendship" role="img" aria-label="Дружба Китая и Беларуси">🇨🇳 🤝 🇧🇾</span>
        </p>
      </div>
    </header>

    <p v-if="failed" role="alert">无法显示 3D 场景，请使用支持 WebGL 2 的浏览器并启用硬件加速。</p>
    <template v-else>
      <div class="tools" role="group" aria-label="音乐与视角 · Музыка и вид">
        <button type="button" class="music" @click.stop="toggleMusic"
          :aria-label="musicPlaying ? '暂停音乐 · Пауза' : '播放音乐 · Включить музыку'"
          :title="musicPlaying ? '暂停 · Пауза — 黑耀《失真回忆》' : '播放 · Включить — 黑耀《失真回忆》'">
          <Music2 class="note" />
          <span>失真回忆</span>
          <Pause v-if="musicPlaying" class="playback" />
          <Play v-else class="playback" />
        </button>
        <span v-if="musicError" class="music-error" role="status">音乐未播放，请重试<br /><span lang="ru">Попробуйте включить музыку ещё раз.</span></span>
        <button type="button" title="自动旋转 · Автовращение" aria-label="自动旋转 · Автовращение" :aria-pressed="rotating"
          @click="rotating = !rotating"><Rotate3d /></button>
        <button type="button" title="重置视角 · Сбросить вид" aria-label="重置视角 · Сбросить вид" @click="reset"><RotateCcw /></button>
        <button v-if="canFullscreen" type="button" :title="fullscreen ? '退出全屏 · Выйти из полноэкранного режима' : '全屏 · На весь экран'"
          :aria-label="fullscreen ? '退出全屏 · Выйти из полноэкранного режима' : '全屏 · На весь экран'" @click="toggleFullscreen">
          <Minimize v-if="fullscreen" /><Fullscreen v-else />
        </button>
      </div>

      <footer>
        <div class="switches">
          <div role="group" aria-label="时段 · Время суток">
            <button type="button" :aria-pressed="!night" @click="night = false">
              <Sun /><span>白天<small lang="ru">День</small></span>
            </button>
            <button type="button" :aria-pressed="night" @click="night = true">
              <Moon /><span>夜晚<small lang="ru">Ночь</small></span>
            </button>
          </div>
          <span class="separator" />
          <div role="group" aria-label="季节 · Время года">
            <button type="button" :aria-pressed="winter" @click="winter = true">
              <Snowflake /><span>新年<small lang="ru">Новый год</small></span>
            </button>
            <button type="button" :aria-pressed="!winter" @click="winter = false">
              <Leaf /><span>夏天<small lang="ru">Лето</small></span>
            </button>
          </div>
        </div>
        <div class="hints">
          <Mouse :size="15" /><span>拖动旋转</span><i /><span class="zoom-hint">滚轮缩放</span>
        </div>
      </footer>
    </template>
  </main>
</template>
