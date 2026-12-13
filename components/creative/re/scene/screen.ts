/**
 * What the laptop shows at 3 PM: a county's solicitation, two hundred
 * pages about what it needs. A generic, made-up document: no real agency,
 * number or client. Drawn to a canvas the scene uses as the screen.
 */

const ASKS = ["Nurses by spring.", "A data team for a migration.", "Somebody who can start on Monday."];

export function drawSolicitation(lines: number, existing?: HTMLCanvasElement) {
  const canvas = existing ?? document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const g = canvas.getContext("2d")!;
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";

  // A PDF viewer at night-mode-off brightness: grey chrome, a white page.
  g.fillStyle = "#3b3f45";
  g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#2c2f34";
  g.fillRect(0, 0, 1024, 46);
  g.fillStyle = "#c9ccd2";
  g.font = `20px ${mono}`;
  g.fillText("Solicitation_2026-0114.pdf   ·   page 1 of 212", 24, 30);

  g.fillStyle = "#fbfaf7";
  g.fillRect(150, 70, 724, 570);
  g.fillStyle = "#1d1c1a";
  g.font = `700 26px ${mono}`;
  g.fillText("REQUEST FOR PROPOSALS", 196, 130);
  g.font = `20px ${mono}`;
  g.fillStyle = "#4a4844";
  g.fillText("Staff augmentation and IT professional services", 196, 166);
  g.fillText("Responses due: 2:00 PM Eastern", 196, 196);
  g.fillStyle = "#d9d5cc";
  g.fillRect(196, 214, 632, 2);

  g.fillStyle = "#1d1c1a";
  g.font = `700 21px ${mono}`;
  g.fillText("Section C.2  What the County needs", 196, 258);

  g.font = `22px ${mono}`;
  ASKS.slice(0, lines).forEach((ask, i) => {
    g.fillStyle = "#a8430f";
    g.fillText("›", 196, 304 + i * 44);
    g.fillStyle = "#1d1c1a";
    g.fillText(ask, 226, 304 + i * 44);
  });

  // The rest of the page, too small to read: grey bars.
  g.fillStyle = "#e4e0d7";
  for (let i = 0; i < 6; i++) {
    g.fillRect(196, 450 + i * 26, 632 * (0.55 + ((i * 37) % 40) / 100), 10);
  }
  return canvas;
}
