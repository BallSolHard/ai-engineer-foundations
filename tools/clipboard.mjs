// Copies text, on a Mac, on Windows and on Linux. Gives back false when it can't.

import { spawnSync } from "node:child_process";

const copiers = [["pbcopy", []], ["clip.exe", []], ["wl-copy", []], ["xclip", ["-selection", "clipboard"]]];

export function copy(text) {
  return copiers.some(([command, args]) => {
    const input = command === "clip.exe" ? Buffer.from("\ufeff" + text, "utf16le") : text; // Windows wants it this way, or it spoils the quote marks
    return spawnSync(command, args, { input, stdio: ["pipe", "ignore", "ignore"] }).status === 0;
  });
}
