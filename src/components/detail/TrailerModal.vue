<script setup lang="ts">
import type { Video } from '@/types'

const props = defineProps<{ videos: Video[]; visible: boolean }>()
const emit = defineEmits<{ close: [] }>()

function getTrailerKey(): string | null {
  const ru = props.videos.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.iso_639_1 === 'ru')
  if (ru) return ru.key
  const en = props.videos.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.iso_639_1 === 'en')
  if (en) return en.key
  const any = props.videos.find(v => v.site === 'YouTube' && v.type === 'Trailer')
  if (any) return any.key
  const vid = props.videos.find(v => v.site === 'YouTube')
  return vid?.key || null
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" :class="$style.backdrop" @click="emit('close')">
        <div :class="$style.modal" @click.stop>
          <button :class="$style.closeBtn" @click="emit('close')">✕</button>
          <div :class="$style.videoWrap">
            <iframe
              v-if="getTrailerKey()"
              :src="`https://www.youtube.com/embed/${getTrailerKey()}?autoplay=1`"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              :class="$style.iframe"
            />
            <div v-else :class="$style.noVideo">Трейлер не найден</div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: $z-modal;
  @include flex-center;
  padding: 24px;
}

.modal {
  position: relative;
  width: 100%;
  max-width: 900px;
  background: $bg-card;
  border-radius: $radius-lg;
  overflow: hidden;
}

.closeBtn {
  @include btn-reset;
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 32px;
  height: 32px;
  @include flex-center;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  color: white;
  font-size: 16px;

  &:hover {
    background: rgba(0, 0, 0, 0.8);
  }
}

.videoWrap {
  position: relative;
  padding-top: 56.25%;
}

.iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.noVideo {
  position: absolute;
  inset: 0;
  @include flex-center;
  color: $text-muted;
  font-size: $font-size-lg;
}
</style>

<style>
.modal-enter-active { transition: all 0.3s ease; }
.modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
