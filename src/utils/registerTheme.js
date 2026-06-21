import fetchNui from "./fetchNui";
import colors from "./colors";
import { useSettingsStore } from "@stores/settings";

/**
 * Busca o tema ("Theme" no vrp) e preenche o estado reativo `theme` do store.
 * Deriva os tons --from/--to a partir do matiz da cor principal. As variáveis são
 * aplicadas direto no elemento raiz via getter `styles`, não no :root. Aceita
 * sobreposições por resource em `theme.scripts[resource]`.
 */
export default async function registerTheme() {
  const theme = await fetchNui("Theme");
  if (!theme) return;

  const settings = useSettingsStore();

  const baseFrom = colors.rgbToHsl(18, 4, 2);
  const baseTo = colors.rgbToHsl(31, 6, 3);

  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  let main = colors.hexToRgb(theme.main);
  if (theme.scripts?.[resource]?.main) {
    const scripted = colors.hexToRgb(theme.scripts[resource].main);
    if (scripted) main = scripted;
  }

  if (main) {
    const hsl = colors.rgbToHsl(main.r, main.g, main.b);
    const from = colors.hslToRgb(
      hsl.h,
      0 == hsl.s ? hsl.s : baseFrom.s,
      baseFrom.l,
    );
    const to = colors.hslToRgb(hsl.h, 0 == hsl.s ? hsl.s : baseTo.s, baseTo.l);
    if (0 == hsl.s) settings.grayscale = true;
    settings.theme.main = `${main.r} ${main.g} ${main.b}`;
    settings.theme.from = `${from.r} ${from.g} ${from.b}`;
    settings.theme.to = `${to.r} ${to.g} ${to.b}`;
  }

  let mainText = colors.hexToRgb(theme.mainText);
  if (theme.scripts?.[resource]?.mainText) {
    const scripted = colors.hexToRgb(theme.scripts[resource].mainText);
    if (scripted) mainText = scripted;
  }

  if (mainText)
    settings.theme.mainText = `${mainText.r} ${mainText.g} ${mainText.b}`;
}
