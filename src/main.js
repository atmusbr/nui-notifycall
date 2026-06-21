import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import App from "./App.vue";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser"); // patch do axios ativo ANTES do mount
  }
  createApp(App).use(createPinia()).mount("#app");
}

bootstrap();
