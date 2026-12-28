import { state } from "./state.js";
import { render, resize } from "./chart.js";
import { playBtn, pauseBtn, yearSlider, topNInput } from "./dom.js";

let timer = null;

export function setYearIndex(idx) {
  state.yearIndex = Math.max(0, Math.min(state.years.length - 1, idx));
  const year = state.years[state.yearIndex];
  render(year);
}

export function startPlaying() {
  if (timer || !state.years.length) return;
  if (state.yearIndex >= state.years.length - 1) setYearIndex(0);
  playBtn.disabled = true;
  pauseBtn.disabled = false;

  timer = setInterval(() => {
    const next = state.yearIndex + 1;
    if (next >= state.years.length) {
      stopPlaying();
      return;
    }
    setYearIndex(next);
  }, 900);
}

export function stopPlaying() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
  playBtn.disabled = false;
  pauseBtn.disabled = true;
}

export function bindEvents() {
  window.addEventListener("resize", () => {
    clearTimeout(window.__baciResizeTimer);
    window.__baciResizeTimer = setTimeout(resize, 120);
  });

  yearSlider.addEventListener("input", (e) => {
    stopPlaying();
    setYearIndex(+e.target.value);
  });

  topNInput.addEventListener("change", () => {
    const year = state.years[state.yearIndex];
    render(year);
  });

  playBtn.addEventListener("click", startPlaying);
  pauseBtn.addEventListener("click", stopPlaying);
}
