<script setup>
import { onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import registerTheme from "@utils/registerTheme";
import Item from "@components/Item.vue";

const settings = useSettingsStore();

onMounted(() => {
  registerTheme();
  document.addEventListener("keydown", (e) => {
    if (settings.display && "Escape" === e.key) settings.close();
  });
  window.addEventListener("message", (e) => {
    const message = e.data;
    switch (message.Action) {
      case "New": {
        const [call, total] = message.Payload;
        const toast = {
          tag: call.code,
          title: call.title,
          location: call.street,
          x: call.x,
          y: call.y,
        };
        if (call.name) toast.username = call.name;
        if (call.vehicle) toast.vehicle = call.vehicle;
        if (call.phone) toast.phone = call.phone;
        settings.total = total;
        settings.create(toast);
        break;
      }
      case "Open":
        settings.display = true;
    }
  });
});
</script>

<template>
  <div class="w-full h-full relative" :style="settings.styles">
    <div
      :class="[
        'w-72 absolute top-1/2 right-6 -translate-y-1/2 overflow-hidden h-full pr-1 scrollbar-hide',
        { 'overflow-y-auto': settings.display },
      ]"
    >
      <Transition name="fade" mode="out-in">
        <TransitionGroup
          name="toasts"
          tag="div"
          class="max-h-full space-y-4 absolute top-1/2 -translate-y-1/2 z-[999]"
          appear
        >
          <Item
            v-for="call in settings.display ? settings.calls : settings.toasts"
            :key="call.id"
            :toast="call"
          />
        </TransitionGroup>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.1s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.toasts-enter-active,
.toasts-leave-active,
.toasts-move {
  transition-duration: 0.3s;
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
.toasts-enter-from,
.toasts-leave-to {
  opacity: 0;
  transform: translate(100%);
}
.toasts-leave-active {
  position: absolute;
}
</style>
