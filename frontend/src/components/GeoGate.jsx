import { useState } from "react";
import { GEO_STATES } from "../hooks/useGeoGate";

const GeoGate = ({ geoState, verifyGeo, submitUsername }) => {
  /* ── Returning user: silently re-checking location ──── */
  if (geoState === GEO_STATES.REVALIDATING) {
    return (
      <div className="w-full max-w-sm">
        <div className="bg-mantle border border-surface-2 rounded-2xl overflow-hidden">
          <div className="h-1 bg-linear-to-r from-mauve via-blue to-sapphire animate-pulse" />
          <div className="p-7 space-y-4 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-linear-to-br from-mauve to-blue flex items-center justify-center">
              <span className="text-xl font-extrabold text-crust tracking-tighter">W</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-text">welcome back!</h2>
              <p className="text-subtext-0 text-sm">checking your location…</p>
            </div>
            <div className="flex justify-center">
              <div className="w-5 h-5 border-2 border-mauve/30 border-t-mauve rounded-full animate-spin" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isLoading = geoState === GEO_STATES.VERIFYING;
  const isDisabled = isLoading || geoState === GEO_STATES.RATE_LIMITED;

  /* ── Username step state ───────────────────────────── */
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [claiming, setClaiming] = useState(false);

  const handleClaim = async () => {
    const clean = usernameInput.trim().toLowerCase();
    if (clean.length < 3 || clean.length > 20) {
      setUsernameError("must be 3-20 characters");
      return;
    }
    if (!/^[a-z0-9_]+$/.test(clean)) {
      setUsernameError("only letters, numbers, and underscores");
      return;
    }

    setClaiming(true);
    setUsernameError("");
    const result = await submitUsername(clean);
    setClaiming(false);

    if (!result.ok) {
      setUsernameError(result.error);
    }
  };

  /* ── Username picker screen ────────────────────────── */
  if (geoState === GEO_STATES.CHOOSING_USERNAME) {
    return (
      <div className="w-full max-w-sm">
        <div className="bg-mantle border border-surface-2 rounded-2xl overflow-hidden">
          <div className="h-1 bg-linear-to-r from-green via-teal to-sapphire" />

          <div className="p-7 space-y-6">
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-green text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-green" />
                location verified
              </div>
              <h2 className="text-xl font-bold text-text">pick a username</h2>
              <p className="text-overlay-2 text-xs">
                this is how others will see you — choose wisely
              </p>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={usernameInput}
                onChange={e => {
                  setUsernameInput(e.target.value.slice(0, 20));
                  setUsernameError("");
                }}
                onKeyDown={e => { if (e.key === "Enter") handleClaim(); }}
                placeholder="e.g. chill_panda"
                autoFocus
                disabled={claiming}
                className="w-full bg-surface-0 border border-surface-2 rounded-xl px-4 py-3 text-text text-sm
                           placeholder-overlay-1 focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal/50"
              />

              {usernameError && (
                <p className="text-red text-xs px-1">{usernameError}</p>
              )}

              <p className="text-overlay-1 text-[11px] px-1">
                3-20 chars · letters, numbers, underscores only
              </p>
            </div>

            <button
              onClick={handleClaim}
              disabled={claiming || !usernameInput.trim()}
              className="w-full rounded-xl py-3 px-6 font-semibold text-sm cursor-pointer
                         bg-linear-to-r from-teal to-sapphire text-crust
                         hover:opacity-90 active:opacity-80
                         disabled:from-overlay-0 disabled:to-overlay-0 disabled:text-overlay-2 disabled:cursor-not-allowed
                         transition-opacity"
            >
              {claiming ? "checking…" : "claim username"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Geo verification screen (default) ─────────────── */
  return (
    <div className="w-full max-w-sm">
      <div className="bg-mantle border border-surface-2 rounded-2xl overflow-hidden">
        {/* Accent bar */}
        <div className="h-1 bg-linear-to-r from-mauve via-blue to-sapphire" />

        <div className="p-7 space-y-6">
          {/* Logo */}
          <div className="text-center space-y-3">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-linear-to-br from-mauve to-blue flex items-center justify-center">
              <span className="text-xl font-extrabold text-crust tracking-tighter">W</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text tracking-tight">WithinU</h1>
              <p className="text-subtext-0 text-sm mt-1">
                anonymous board for <span className="text-lavender font-medium">TCET</span> students
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-overlay-2 text-xs leading-relaxed text-center">
            say what's on your mind — no sign-ups, no names.
            only works if you're <span className="text-subtext-0">on campus</span>.
          </p>

          {/* Feature tags */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {["Anonymous", "Campus only", "Real-time"].map(label => (
              <span key={label} className="text-overlay-2 text-[11px] font-medium bg-surface-0 border border-surface-2 rounded-full px-3 py-1">
                {label}
              </span>
            ))}
          </div>

          {/* Status area */}
          <div className="min-h-10">
            {geoState === GEO_STATES.IDLE && (
              <p className="text-subtext-0 text-sm text-center">drop your location to get in</p>
            )}
            {geoState === GEO_STATES.VERIFIED && (
              <div className="flex items-center justify-center gap-2 text-green text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-green" />
                you're in — loading
              </div>
            )}
            {geoState === GEO_STATES.DENIED && (
              <div className="bg-red/10 border border-red/20 rounded-lg px-4 py-2.5 text-center">
                <p className="text-red text-sm font-medium">not on campus</p>
                <p className="text-red/60 text-xs mt-0.5">head to TCET and try again</p>
              </div>
            )}
            {geoState === GEO_STATES.RATE_LIMITED && (
              <div className="bg-yellow/10 border border-yellow/20 rounded-lg px-4 py-2.5 text-center">
                <p className="text-yellow text-sm font-medium">too many attempts — wait a bit</p>
              </div>
            )}
            {geoState === GEO_STATES.LOCATION_ERROR && (
              <div className="bg-peach/10 border border-peach/20 rounded-lg px-4 py-2.5 text-center">
                <p className="text-peach text-sm font-medium">can't access your location</p>
                <p className="text-peach/60 text-xs mt-0.5">check browser permissions</p>
              </div>
            )}
          </div>

          {/* Button */}
          <button
            onClick={() => verifyGeo()}
            disabled={isDisabled}
            className="w-full rounded-xl py-3 px-6 font-semibold text-sm cursor-pointer
                       bg-linear-to-r from-mauve to-blue text-crust
                       hover:opacity-90 active:opacity-80
                       disabled:from-overlay-0 disabled:to-overlay-0 disabled:text-overlay-2 disabled:cursor-not-allowed
                       transition-opacity"
          >
            {geoState === GEO_STATES.DENIED || geoState === GEO_STATES.LOCATION_ERROR
              ? "try again"
              : isLoading
                ? "checking…"
                : "verify location"}
          </button>

          <p className="text-overlay-1 text-[11px] text-center">
            location is checked once & never stored
          </p>
        </div>
      </div>
    </div>
  );
};

export default GeoGate;