<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Box, Fullscreen, Leaf, Minimize, Moon, Mouse, Rotate3d, RotateCcw, Snowflake, Sun,
} from '@lucide/vue'
import { createCourtyard } from './scenes/khrushchyovka'

const canvas = ref<HTMLCanvasElement>()
const night = ref(true)
const winter = ref(true)
const rotating = ref(false)
const fullscreen = ref(false)
const failed = ref(false)
const canFullscreen = document.fullscreenEnabled
let courtyard: ReturnType<typeof createCourtyard> | undefined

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
    courtyard = createCourtyard(canvas.value!, () => { rotating.value = false })
  } catch (error) {
    failed.value = true
    console.error(error)
  }
})

watch(night, value => courtyard?.setNight(value))
watch(winter, value => courtyard?.setWinter(value))
watch(rotating, value => courtyard?.setRotating(value))

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  courtyard?.dispose()
})
</script>

<template>
  <main :class="{ daylight: !night, summer: !winter }">
    <canvas ref="canvas" aria-label="赫鲁晓夫楼三维微缩场景，可拖动旋转、滚轮缩放" />
    <header>
      <div class="scene-label"><Box :size="19" /> SCENE 001</div>
      <h1>赫鲁晓夫楼</h1>
    </header>

    <p v-if="failed" role="alert">无法显示 3D 场景，请使用支持 WebGL 2 的浏览器并启用硬件加速。</p>
    <template v-else>
      <div class="tools" role="group" aria-label="视角控制">
        <button type="button" title="自动旋转" aria-label="自动旋转" :aria-pressed="rotating"
          @click="rotating = !rotating"><Rotate3d /></button>
        <button type="button" title="重置视角" aria-label="重置视角" @click="reset"><RotateCcw /></button>
        <button v-if="canFullscreen" type="button" :title="fullscreen ? '退出全屏' : '全屏'"
          :aria-label="fullscreen ? '退出全屏' : '全屏'" @click="toggleFullscreen">
          <Minimize v-if="fullscreen" /><Fullscreen v-else />
        </button>
      </div>

      <footer>
        <div class="switches">
          <div role="group" aria-label="时段">
            <button type="button" :aria-pressed="!night" @click="night = false"><Sun />白天</button>
            <button type="button" :aria-pressed="night" @click="night = true"><Moon />夜晚</button>
          </div>
          <span class="separator" />
          <div role="group" aria-label="季节">
            <button type="button" :aria-pressed="winter" @click="winter = true"><Snowflake />新年</button>
            <button type="button" :aria-pressed="!winter" @click="winter = false"><Leaf />夏天</button>
          </div>
        </div>
        <div class="hints">
          <Mouse :size="15" /><span>拖动旋转</span><i /><span class="zoom-hint">滚轮缩放</span>
        </div>
      </footer>
    </template>
  </main>
</template>
