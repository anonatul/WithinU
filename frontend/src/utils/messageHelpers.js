/* ── Deterministic pastel avatar colours ─────────────────── */
const AVATAR_COLORS = [
  "from-mauve to-blue",
  "from-blue to-sapphire",
  "from-teal to-green",
  "from-peach to-maroon",
  "from-pink to-mauve",
  "from-flamingo to-pink",
  "from-sapphire to-teal",
  "from-green to-teal",
];

/* Hash a UUID string to a stable positive integer */
function hashId(id) {
  if (typeof id === "number") return Math.abs(id);
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function avatarGradient(id) {
  return AVATAR_COLORS[hashId(id) % AVATAR_COLORS.length];
}

/* ── Fun anonymous names ─────────────────────────────────── */
const ADJ = [
  "Sleepy", "Chill", "Lowkey", "Chaotic", "Broke", "Curious",
  "Silent", "Hungry", "Bored", "Late", "Lost", "Sneaky",
  "Restless", "Bold", "Lazy", "Hyper", "Shy", "Random",
  "Grumpy", "Calm", "Tired", "Weird", "Cozy", "Loud",
];
const NOUN = [
  "Coder", "Panda", "Backbencher", "Nerd", "Ghost", "Intern",
  "Raccoon", "Penguin", "Topper", "Rebel", "Potato", "Cat",
  "Owl", "Pigeon", "Bunker", "Viber", "Hacker", "Mugger",
  "Chai", "Parrot", "Fox", "Tadpole", "Sparrow", "Drifter",
];

export function anonName(id) {
  const h = hashId(id);
  return `${ADJ[h % ADJ.length]}${NOUN[(h * 7) % NOUN.length]}`;
}

export function anonInitial(id) {
  const h = hashId(id);
  return NOUN[(h * 7) % NOUN.length][0];
}

/* ── Relative timestamp ──────────────────────────────────── */
export function relativeTime(dateStr) {
  if (!dateStr) return "";
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  if (isNaN(then)) return "";
  const diff = Math.max(0, now - then);
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(dateStr).toLocaleDateString([], { month: "short", day: "numeric" });
}
