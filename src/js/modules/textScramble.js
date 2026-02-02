const DEFAULT_CHARS = "!<>\\/=+*^?#%$@&0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

class TextScramble {
  constructor(element, options) {
    this.element = element;
    this.chars = options.chars || DEFAULT_CHARS;
    this.duration = options.duration || 1000;
    this.frameRequest = null;
    this.queue = [];
    this.resolve = null;
    this.frame = 0;
    this.totalFrames = Math.max(1, Math.round(this.duration / (1000 / 60)));
  }

  setText(newText) {
    const oldText = this.element.textContent || "";
    const length = Math.max(oldText.length, newText.length);
    this.queue = [];

    for (let i = 0; i < length; i += 1) {
      const from = oldText[i] || "";
      const to = newText[i] || "";
      const start = randomInt(0, Math.floor(this.totalFrames * 0.35));
      const end = Math.min(
        this.totalFrames,
        start + randomInt(Math.floor(this.totalFrames * 0.3), this.totalFrames)
      );
      this.queue.push({ from, to, start, end, char: "" });
    }

    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;

    return new Promise((resolve) => {
      this.resolve = resolve;
      this.update();
    });
  }

  update() {
    let output = "";
    let complete = 0;

    for (let i = 0; i < this.queue.length; i += 1) {
      const item = this.queue[i];
      if (this.frame >= item.end) {
        complete += 1;
        output += item.to;
      } else if (this.frame >= item.start) {
        if (!item.char || Math.random() < 0.65) {
          item.char = this.randomChar();
        }
        output += item.char;
      } else {
        output += item.from;
      }
    }

    this.element.textContent = output;

    if (complete === this.queue.length) {
      this.resolve();
      return;
    }

    this.frame += 1;
    this.frameRequest = requestAnimationFrame(() => this.update());
  }

  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

function randomInt(min, max) {
  if (max <= min) return min;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function initHeroScramble() {
  const element = document.getElementById("heroScramble");
  if (!element) {
    console.warn("initHeroScramble: #heroScramble nicht gefunden.");
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phrases = ["3D Artist", "3D Designer", "Motion Designer", "Animator"];

  if (prefersReducedMotion) {
    element.textContent = phrases[0];
    return;
  }

  const scrambler = new TextScramble(element, {
    duration: 500,
    chars: DEFAULT_CHARS,
  });

  let index = 0;
  const hold = 1100;

  const loop = () => {
    scrambler.setText(phrases[index]).then(() => {
      setTimeout(() => {
        index = (index + 1) % phrases.length;
        loop();
      }, hold);
    });
  };

  loop();
}
