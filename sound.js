// Render periodic tracks once. The audio clock keeps time independently of WebGL.
const rate = 22050,
  duration = 48,
  length = rate * duration,
  tau = 2 * Math.PI;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function note(samples, start, freq, level, decay, partials) {
  const offset = Math.round(start * rate);
  for (const [ratio, gain] of partials) {
    const life = decay / Math.sqrt(ratio);
    for (let i = 0; i < rate * life * 9; i++) {
      const t = i / rate;
      // Wrap ringing notes across the loop boundary.
      samples[(offset + i) % length] +=
        level *
        gain *
        Math.min(1, t / 0.013) *
        Math.exp(-t / life) *
        Math.sin(tau * freq * ratio * t);
    }
  }
}
function piano(samples) {
  const strings = [
    [1, 1],
    [1.001, 0.28],
    [2.002, 0.34],
    [3.008, 0.14],
    [4.019, 0.065],
    [6.05, 0.025],
  ];
  const bars = [
    [38, 45, 54, 69, 66, 64],
    [35, 42, 50, 62, 66, 69],
    [31, 38, 47, 71, 69, 66],
    [33, 40, 52, 64, 62, null],
    [42, 49, 57, 66, 69, 73],
    [35, 42, 50, 74, 73, 69],
    [31, 38, 47, 71, 66, 64],
    [33, 40, 50, 64, 62, null],
  ];
  bars.forEach((bar, b) =>
    bar.forEach((key, i) => {
      if (!key) return;
      const time = b * 6 + [0, 0.79, 1.48, 1.55, 3.72, 4.49][i];
      const volume = [0.105, 0.06, 0.07, 0.115, 0.09, 0.064][i];
      note(samples, time, hz(key), volume, i < 3 ? 1.52 : 1.04, strings);
      note(samples, time + 0.36, hz(key), volume * 0.13, 0.91, strings);
    }),
  );
}
function coast(samples) {
  let swell = 0,
    breeze = 0,
    rustle = 0;
  for (let i = 0; i < length; i++) {
    const phase = (tau * i) / length;
    const wave = (1 + Math.sin(phase * 7 + 0.7 * Math.sin(phase * 3))) / 2;
    const noise = Math.random() * 2 - 1;
    swell += 0.09 * (noise - swell);
    breeze += 0.024 * (noise - breeze);
    rustle += 0.54 * (noise - rustle);
    const surf = (swell - breeze) * (0.11 + 0.28 * wave ** 2);
    const leaves =
      (rustle - swell) *
      (0.014 + 0.009 * Math.sin(phase * 5) + 0.02 * wave ** 3);
    samples[i] =
      (surf + leaves + breeze * 0.16) *
      Math.min(1, i / 500, (length - i) / 500);
  }
  for (const start of [5, 21, 38]) {
    const pitch = 1500 + Math.random() * 560;
    for (const delay of [0, 0.28, 0.67]) {
      let phase = 0;
      for (let i = 0; i < rate * 0.18; i++) {
        const u = i / (rate * 0.18);
        phase +=
          (tau * pitch * (1 + 0.25 * Math.sin(u * 3.9) + delay * 0.24)) / rate;
        samples[Math.floor((start + delay) * rate) + i] +=
          0.016 * Math.sin(phase) * Math.sin(Math.PI * u) ** 2;
      }
    }
  }
  for (const [time, key] of [
    [12, 81],
    [12.42, 86],
    [31, 78],
    [32.2, 81],
    [47, 76],
  ])
    note(samples, time, hz(key), 0.024, 0.98, [
      [1, 1],
      [2.71, 0.26],
      [5.4, 0.07],
    ]);
}

const panel = document.querySelector("#sounds");
const trigger = document.querySelector("#speaker");
const volume = panel.querySelector("input[type=range]");
const toggles = [...panel.querySelectorAll("input[type=checkbox]")];
const storageKey = "miniature-island.volume";
try {
  volume.value = localStorage.getItem(storageKey) ?? 40;
} catch {}
let context, master;
const channels = [];
function makeChannel(render) {
  const buffer = context.createBuffer(1, length, rate);
  render(buffer.getChannelData(0));
  const player = context.createBufferSource();
  player.buffer = buffer;
  player.loop = true;
  const channel = context.createGain();
  channel.gain.value = 0;
  player.connect(channel).connect(master);
  player.start();
  return channel;
}
function update() {
  const audible =
    toggles.some((box) => box.checked) && volume.valueAsNumber > 0;
  trigger.classList.toggle("playing", audible);
  if (!context) return;
  const now = context.currentTime;
  master.gain.setTargetAtTime(volume.valueAsNumber / 100, now, 0.035);
  channels.forEach((channel, i) =>
    channel?.gain.setTargetAtTime(toggles[i].checked ? 1 : 0, now, 0.19),
  );
}
toggles.forEach(
  (box, i) =>
    (box.onchange = async () => {
      try {
        if (!context) {
          context = new AudioContext();
          master = context.createGain();
          master.gain.value = 0;
          master.connect(context.destination);
        }
        const ready = context.resume();
        channels[i] ??= makeChannel([piano, coast][i]);
        update();
        await ready;
        panel.querySelector("output").textContent = "";
      } catch {
        box.checked = false;
        update();
        panel.querySelector("output").textContent =
          "無法播放，請檢查瀏覽器音效權限。";
      }
    }),
);
volume.oninput = () => {
  update();
  try {
    localStorage.setItem(storageKey, volume.value);
  } catch {}
};
function show(open) {
  panel.hidden = !open;
  trigger.setAttribute("aria-expanded", String(open));
}
trigger.onclick = () => show(panel.hidden);
document.addEventListener("pointerdown", (e) => {
  if (!panel.contains(e.target) && !trigger.contains(e.target)) show(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) {
    show(false);
    trigger.focus();
  }
});
