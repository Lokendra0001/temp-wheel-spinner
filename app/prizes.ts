export type Prize = {
  /** Old price, shown crossed out. */
  was: string;
  big: string;
  lines: string[];
  /** Only awarded on every 20th spin. */
  rare: boolean;
  /** "Better luck next time" slice. */
  lose: boolean;
};
export type Config = { entryFee: string; prizes: Prize[] };

export const RARE_EVERY = 20;
export const MIN_PRIZES = 2;
export const MAX_PRIZES = 10;
export const MAX_LINES = 4;

const base = { was: "", rare: false, lose: false };

// Used until options are saved from /edit. Clockwise order on the wheel.
export const DEFAULTS: Config = {
  entryFee: "₹100",
  prizes: [
    { ...base, was: "₹3,100", big: "₹0", lines: ["Kundali (astrology)", "or palmistry", "FREE"], rare: true },
    { ...base, big: "20% OFF", lines: ["on Vastu", "+ Kundali analysis", "+ Signature analysis", "+ Name correction"] },
    { ...base, big: "1 + 1", lines: ["Buy 1 Kundali,", "get 1 free"] },
    { ...base, big: "2 + 1", lines: ["Buy 2 Kundali,", "get 1 free"], rare: true },
    { ...base, big: "10% OFF", lines: ["on Vastu logo", "+ Kundali analysis", "+ Signature analysis", "+ Name correction"] },
    { ...base, big: "FREE", lines: ["Kundali + bracelet", "worth ₹1,500"] },
    { ...base, big: "Better luck", lines: ["next time"], lose: true },
  ],
};
