import type { AcerolaAsciiNode, AcerolaAsciiNodeOptions } from "../../src/AcerolaAsciiNode.ts";
import {
  ASCII_DEMO_PRESETS,
  ASCII_NUMERIC_CONTROLS,
  ASCII_TOGGLE_CONTROLS,
  DEFAULT_ASCII_DEMO_EFFECT,
  type AsciiNumericControlKey,
  type AsciiToggleControlKey,
} from "../../src/demoPresets.ts";

type ControlState = {
  [key in AsciiNumericControlKey | AsciiToggleControlKey]: NonNullable<AcerolaAsciiNodeOptions[key]>;
};

const numericControlKeys = new Set<string>(ASCII_NUMERIC_CONTROLS.map((control) => control.key));
const toggleControlKeys = new Set<string>(ASCII_TOGGLE_CONTROLS.map((control) => control.key));

function createLabel(className: string, text: string): HTMLSpanElement {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

function createInitialState(effect: AcerolaAsciiNodeOptions): ControlState {
  return {
    edgeThreshold: effect.edgeThreshold ?? DEFAULT_ASCII_DEMO_EFFECT.edgeThreshold ?? 10,
    normalThreshold: effect.normalThreshold ?? DEFAULT_ASCII_DEMO_EFFECT.normalThreshold ?? 0.18,
    depthThreshold: effect.depthThreshold ?? DEFAULT_ASCII_DEMO_EFFECT.depthThreshold ?? 0.11,
    exposure: effect.exposure ?? DEFAULT_ASCII_DEMO_EFFECT.exposure ?? 1.25,
    attenuation: effect.attenuation ?? DEFAULT_ASCII_DEMO_EFFECT.attenuation ?? 1.2,
    blendWithBase: effect.blendWithBase ?? DEFAULT_ASCII_DEMO_EFFECT.blendWithBase ?? 0.24,
    depthFalloff: effect.depthFalloff ?? DEFAULT_ASCII_DEMO_EFFECT.depthFalloff ?? 0.18,
    depthOffset: effect.depthOffset ?? DEFAULT_ASCII_DEMO_EFFECT.depthOffset ?? 110,
    edges: effect.edges ?? DEFAULT_ASCII_DEMO_EFFECT.edges ?? true,
    fill: effect.fill ?? DEFAULT_ASCII_DEMO_EFFECT.fill ?? true,
    invertLuminance: effect.invertLuminance ?? DEFAULT_ASCII_DEMO_EFFECT.invertLuminance ?? false,
  };
}

export function createAsciiControlPanel(
  container: HTMLElement,
  asciiNode: AcerolaAsciiNode,
  initialEffect: AcerolaAsciiNodeOptions,
): void {
  const state = createInitialState(initialEffect);
  let activePresetId = "balanced";
  let hidden = false;

  const root = document.createElement("div");
  root.className = "controls__panel";

  const header = document.createElement("div");
  header.className = "controls__header";

  const titleGroup = document.createElement("div");
  titleGroup.append(
    createLabel("controls__eyebrow", "Live Controls"),
    createLabel("controls__hint", "`M` toggles this panel"),
  );

  const collapseButton = document.createElement("button");
  collapseButton.type = "button";
  collapseButton.className = "controls__collapse";
  collapseButton.textContent = "Hide";
  header.append(titleGroup, collapseButton);

  const body = document.createElement("div");
  body.className = "controls__body";

  const presetSection = document.createElement("section");
  presetSection.className = "controls__section";
  presetSection.append(createLabel("controls__section-title", "Presets"));

  const presetDescription = document.createElement("p");
  presetDescription.className = "controls__description";
  presetSection.append(presetDescription);

  const presetButtons = document.createElement("div");
  presetButtons.className = "controls__preset-grid";
  presetSection.append(presetButtons);

  const toggleSection = document.createElement("section");
  toggleSection.className = "controls__section";
  toggleSection.append(createLabel("controls__section-title", "Toggles"));

  const toggleInputs = new Map<AsciiToggleControlKey, HTMLInputElement>();
  for (const control of ASCII_TOGGLE_CONTROLS) {
    const row = document.createElement("label");
    row.className = "controls__toggle";

    const text = createLabel("controls__toggle-label", control.label);
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = state[control.key];

    input.addEventListener("change", () => {
      state[control.key] = input.checked;
      activePresetId = "";
      asciiNode.applyOptions({ [control.key]: input.checked });
      updatePresetButtons();
    });

    toggleInputs.set(control.key, input);
    row.append(text, input);
    toggleSection.append(row);
  }

  const numericSection = document.createElement("section");
  numericSection.className = "controls__section";
  numericSection.append(createLabel("controls__section-title", "Tuning"));

  const numericInputs = new Map<AsciiNumericControlKey, HTMLInputElement>();
  const numericOutputs = new Map<AsciiNumericControlKey, HTMLSpanElement>();

  for (const control of ASCII_NUMERIC_CONTROLS) {
    const row = document.createElement("label");
    row.className = "controls__row";

    const top = document.createElement("span");
    top.className = "controls__row-top";

    const label = createLabel("controls__row-label", control.label);
    const value = createLabel(
      "controls__row-value",
      control.format ? control.format(state[control.key]) : String(state[control.key]),
    );

    const input = document.createElement("input");
    input.type = "range";
    input.min = String(control.min);
    input.max = String(control.max);
    input.step = String(control.step);
    input.value = String(state[control.key]);

    input.addEventListener("input", () => {
      const nextValue = Number(input.value);
      state[control.key] = nextValue;
      value.textContent = control.format ? control.format(nextValue) : String(nextValue);
      activePresetId = "";
      asciiNode.applyOptions({ [control.key]: nextValue });
      updatePresetButtons();
    });

    top.append(label, value);
    row.append(top, input);
    numericInputs.set(control.key, input);
    numericOutputs.set(control.key, value);
    numericSection.append(row);
  }

  body.append(presetSection, toggleSection, numericSection);
  root.append(header, body);
  container.replaceChildren(root);

  function syncInputs(): void {
    for (const control of ASCII_TOGGLE_CONTROLS) {
      const input = toggleInputs.get(control.key);
      if (input) {
        input.checked = state[control.key];
      }
    }

    for (const control of ASCII_NUMERIC_CONTROLS) {
      const input = numericInputs.get(control.key);
      const output = numericOutputs.get(control.key);
      const value = state[control.key];
      if (input) {
        input.value = String(value);
      }
      if (output) {
        output.textContent = control.format ? control.format(value) : String(value);
      }
    }
  }

  function updatePresetButtons(): void {
    for (const button of presetButtons.querySelectorAll<HTMLButtonElement>("button[data-preset-id]")) {
      button.classList.toggle("is-active", button.dataset.presetId === activePresetId);
    }

    const activePreset = ASCII_DEMO_PRESETS.find((preset) => preset.id === activePresetId);
    presetDescription.textContent = activePreset
      ? activePreset.description
      : "Custom mix. Sliders no longer match a named preset.";
  }

  function applyPreset(presetId: string): void {
    const preset = ASCII_DEMO_PRESETS.find((entry) => entry.id === presetId);
    if (!preset) {
      return;
    }

    for (const [key, value] of Object.entries(preset.effect)) {
      if (value === undefined) {
        continue;
      }

      if (numericControlKeys.has(key) || toggleControlKeys.has(key)) {
        (state as Record<string, number | boolean>)[key] = value as number | boolean;
      }
    }

    activePresetId = preset.id;
    syncInputs();
    asciiNode.applyOptions(preset.effect);
    updatePresetButtons();
  }

  function setHidden(nextHidden: boolean): void {
    hidden = nextHidden;
    root.classList.toggle("is-hidden", hidden);
    collapseButton.textContent = hidden ? "Show" : "Hide";
  }

  for (const preset of ASCII_DEMO_PRESETS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.presetId = preset.id;
    button.className = "controls__preset";
    button.textContent = preset.label;
    button.addEventListener("click", () => applyPreset(preset.id));
    presetButtons.append(button);
  }

  collapseButton.addEventListener("click", () => setHidden(!hidden));

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    if (event.key.toLowerCase() !== "m") {
      return;
    }

    event.preventDefault();
    setHidden(!hidden);
  };

  window.addEventListener("keydown", onKeyDown);
  applyPreset(activePresetId);
}
