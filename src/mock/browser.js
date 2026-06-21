/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, as chamadas axios para
 * `https://<resource>/<callback>` não resolvem, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso.
 *
 * Este projeto usa **axios** (não `window.fetch`), então o mock substitui o
 * adapter do axios em vez de patchear o fetch. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import axios from "axios";
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "notifycall";
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta as chamadas NUI substituindo o adapter do axios.
  //    URLs https://(<resource>|vrp|nui-fallback)/<callback> são roteadas pelos
  //    handlers abaixo; qualquer outra cai no adapter real.
  const realAdapter = axios.getAdapter(axios.defaults.adapter);
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Waypoint: (body) => {
      console.log("[mock] Waypoint", body);
      return {};
    },
    Phone: (body) => {
      console.log("[mock] Phone", body);
      return {};
    },
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  const ROUTE = new RegExp(`^https?://(?:${RESOURCE}|vrp|nui-fallback)/(.+)$`);

  axios.defaults.adapter = async (config) => {
    const url = config.url ?? "";
    const match = ROUTE.exec(url);
    if (!match) return realAdapter(config);

    const method = match[1];
    let body = {};
    try {
      if (config.data) body = JSON.parse(config.data);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return {
      data: data ?? {},
      status: 200,
      statusText: "OK",
      headers: { "content-type": "application/json" },
      config,
      request: {},
    };
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  let nextCode = 1;
  const newCall = (call = {}) =>
    send("New", [
      {
        code: call.code ?? `10-${30 + nextCode++}`,
        title: call.title ?? "Roubo em andamento",
        street: call.street ?? "Av. Vespucci, Downtown",
        x: call.x ?? 215.7,
        y: call.y ?? -810.2,
        name: call.name,
        vehicle: call.vehicle,
        phone: call.phone,
      },
      call.total ?? 5,
    ]);

  window.nui = {
    send,
    open: () => send("Open"),
    newCall,
  };

  const seed = () => {
    newCall({
      code: "10-31",
      title: "Roubo a mão armada",
      street: "Legion Square",
      name: "Carlos Pereira",
      vehicle: "Sultan RS preto",
      phone: "555-0142",
    });
    newCall({
      code: "10-50",
      title: "Acidente de trânsito",
      street: "Del Perro Fwy",
      name: "Ana Souza",
    });

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                  // abre o painel de chamados",
        "  nui.newCall({ title, street, name, ... })   // dispara um novo chamado/toast",
        "  nui.send('Open')                            // evento cru",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (App.vue registra o listener no onMounted).
  setTimeout(seed, 50);
}
