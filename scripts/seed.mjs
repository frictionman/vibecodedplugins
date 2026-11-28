// Seeds a running dev server with demo plugins: `npm run dev` then `npm run seed`.
// The zips contain empty placeholder bundles, so they're for trying the site out only.
import JSZip from "jszip";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

const demos = [
  { name: "Wobble Box", author: "tapehead", category: "Effect", tagline: "Tape wow and flutter with saturation and noise controls.", tags: "lofi, tape, saturation", os: ["macOS", "Windows"], daw: ["Ableton Live", "FL Studio"], bundles: ["Wobble Box.vst3", "Wobble Box.component"], builtWith: "Claude + JUCE" },
  { name: "Glitter Pad", author: "softsynthsally", category: "Synth", tagline: "Wide supersaw pad synth with a built-in shimmer reverb.", tags: "pads, ambient, supersaw", os: ["macOS", "Windows", "Linux"], daw: ["Bitwig", "Reaper"], bundles: ["Glitter Pad.vst3", "Glitter Pad.clap"], builtWith: "Cursor" },
  { name: "Kick Cannon", author: "808mafia", category: "Drums", tagline: "Kick drum designer with pitch envelope, click and sub controls.", tags: "kick, 808, drums", os: ["Windows"], daw: ["FL Studio"], bundles: ["Kick Cannon.vst3"], builtWith: "Claude" },
  { name: "Chord Goblin", author: "midimonk", category: "MIDI", tagline: "Turns single MIDI notes into voiced chords in any key.", tags: "chords, midi, generator", os: ["macOS"], daw: ["Logic Pro", "Ableton Live"], bundles: ["Chord Goblin.component", "Chord Goblin.clap"], builtWith: "Claude Code" },
  { name: "Tiny Meter", author: "gainstage", category: "Utility", tagline: "Compact LUFS and true-peak loudness meter.", tags: "metering, loudness, mixing", os: ["macOS", "Windows", "Linux"], daw: ["Reaper", "Cubase", "Studio One"], bundles: ["Tiny Meter.vst3", "Tiny Meter.clap", "Tiny Meter.component"], builtWith: "" },
  { name: "Crate Digger", author: "dustyfingers", category: "Sampler", tagline: "Drop in a loop and slice it across 16 pads automatically.", tags: "sampler, chops, lofi", os: ["macOS", "Windows"], daw: ["Ableton Live", "FL Studio", "Logic Pro"], bundles: ["Crate Digger.vst3"], builtWith: "Claude" },
];

for (const d of demos) {
  const zip = new JSZip();
  for (const b of d.bundles) zip.file(`${b}/Contents/README.txt`, "placeholder");
  const blob = new Blob([await zip.generateAsync({ type: "uint8array" })], { type: "application/zip" });
  const fd = new FormData();
  for (const k of ["name", "author", "category", "tagline", "tags", "builtWith"]) fd.set(k, d[k]);
  fd.set("description", `${d.tagline}\n\nDemo listing.`);
  d.os.forEach((o) => fd.append("os", o));
  d.daw.forEach((o) => fd.append("daw", o));
  fd.set("agree", "yes");
  fd.set("file", blob, `${d.name}.zip`);
  const res = await fetch(`${BASE}/api/plugins`, { method: "POST", body: fd, headers: { "x-forwarded-for": `seed-${d.name}` } });
  console.log(d.name, res.status, await res.text());
}
