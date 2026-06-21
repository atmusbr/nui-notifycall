import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/** Zero à esquerda para horas/minutos (9 → "09"). */
const pad = (n) => (n < 10 ? "0" + n : n);

/** Estado dos chamados/toasts do dispatch (lista, painel aberto, tema). */
export const useSettingsStore = defineStore("settings", {
  state: () => ({
    display: false,
    id: 0,
    total: 5,
    toasts: [],
    calls: [],
    grayscale: false,
    theme: {
      main: "88 101 242",
      mainText: "255 255 255",
      from: "2 3 18",
      to: "3 5 31",
    },
  }),
  getters: {
    /** Achata `theme` em variáveis CSS (`--main`, `--mainText`, `--from`…). */
    styles() {
      const flatten = (obj, prefix = "") => {
        const out = {};
        for (const key in obj) {
          if (!obj.hasOwnProperty(key)) continue;
          const name = prefix ? `${prefix}-${key}` : `--${key}`;
          if ("object" === typeof obj[key])
            Object.assign(out, flatten(obj[key], name));
          else out[name] = obj[key];
        }
        return out;
      };
      return flatten(this.theme);
    },
  },
  actions: {
    /** Cria um chamado. Entra na lista `calls`; se o painel está fechado, vira
     *  toast temporário que se auto-remove após `timeout`. */
    create({ tag, title, username, vehicle, location, phone, x, y, timeout }) {
      const now = new Date();
      const call = {
        tag,
        title,
        username,
        vehicle,
        location,
        phone,
        x,
        y,
        time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
        timeout: (timeout ?? 1e4) + 50,
        id: this.id++,
      };
      if (this.calls.length >= this.total) this.calls.pop();
      this.calls.unshift(call);
      if (!this.display) {
        this.toasts.unshift(call);
        setTimeout(
          () => {
            const index = this.toasts.indexOf(call);
            if (index > -1) this.toasts.splice(index, 1);
          },
          (timeout ?? 1e4) + 100,
        );
      }
    },
    waypoint(x, y) {
      fetchNui("Waypoint", { x, y });
      this.display = false;
    },
    phone(phone) {
      fetchNui("Phone", { phone });
      this.display = false;
    },
    close() {
      fetchNui("Close");
      this.display = false;
    },
  },
});
