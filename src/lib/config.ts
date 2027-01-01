const raw = Number(process.env.SIMILARITY_THRESHOLD || 0.55);

if (!(raw >= 0 && raw <= 1)) {
  throw new Error("SIMILARITY_THRESHOLD must be a number from 0 to 1");
}

export const SIMILARITY_THRESHOLD = raw;