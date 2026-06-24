<script setup>
import { useSettingsStore } from "@stores/settings";
import LocationIcon from "@icons/Location.vue";
import PhoneIcon from "@icons/Phone.vue";
import PersonIcon from "@icons/Person.vue";
import CarIcon from "@icons/Car.vue";

defineProps(["toast"]);

const settings = useSettingsStore();
</script>

<template>
  <div
    class="flex items-stretch relative rounded-md w-72 min-w-72 max-w-72 overflow-hidden bg-default"
    ref="card"
  >
    <div
      class="absolute top-0 left-0 w-full h-full z-0 pointer-events-none opacity-50"
    >
      <div
        :class="[
          'absolute -top-28 -left-24 w-48 h-48 opacity-40',
          [
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ],
        ]"
      ></div>
      <div
        :class="[
          'absolute -top-14 -left-12 w-48 h-48 opacity-20',
          [
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ],
        ]"
      ></div>
      <div
        :class="[
          'absolute -bottom-12 -right-7 w-44 h-44 opacity-25',
          [
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ],
        ]"
      ></div>
      <div
        :class="[
          'absolute -bottom-16 -right-14 w-48 h-48 opacity-15',
          [
            settings.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ],
        ]"
      ></div>
    </div>
    <div
      class="relative flex-1 flex flex-col items-start px-5 py-4 font-medium text-sm overflow-hidden"
    >
      <div
        :class="[
          'py-0.5 px-1.5 rounded uppercase tracking-widest',
          [
            settings.grayscale
              ? 'bg-white text-black'
              : 'bg-main text-mainText',
          ],
        ]"
      >
        {{ toast.tag }}
      </div>
      <h1 class="text-base font-medium notification-title mt-2">
        {{ toast.title }}
      </h1>
      <div
        v-if="toast.username"
        class="w-full flex items-center gap-2 text-white/50 mt-2"
      >
        <PersonIcon class="w-3 h-3 min-w-3 min-h-3" />
        <p class="flex-1 truncate">{{ toast.username }}</p>
      </div>
      <div
        v-if="toast.vehicle"
        class="w-full flex items-center gap-2 text-white/50 mt-2"
      >
        <CarIcon class="w-3 h-3 min-w-3 min-h-3" />
        <p class="flex-1 truncate">{{ toast.vehicle }}</p>
      </div>
      <div class="flex items-center justify-between gap-4 w-full mt-1">
        <div
          class="flex-1 flex items-center gap-2 text-white/50 overflow-hidden"
        >
          <LocationIcon class="w-3 h-3 min-w-3 min-h-3" />
          <p class="flex-1 truncate">{{ toast.location }}</p>
        </div>
        <p class="font-normal whitespace-nowrap text-white/50">
          {{ toast.time }}
        </p>
      </div>
    </div>
    <div
      v-if="settings.display"
      class="relative w-11 min-w-11 flex flex-col items-stretch"
    >
      <button
        class="flex-1 flex items-center justify-center bg-black/20"
        @click="settings.waypoint(toast.x, toast.y)"
      >
        <LocationIcon class="w-5 h-5" />
      </button>
      <button
        v-if="toast.phone"
        class="flex-1 flex items-center justify-center bg-black/20"
        @click="settings.phone(toast.phone)"
      >
        <PhoneIcon class="w-5 h-5" />
      </button>
    </div>
  </div>
</template>
