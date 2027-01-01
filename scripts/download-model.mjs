import path from "node:path";
import { env, pipeline } from "@huggingface/transformers";

// Must be the same folder and model as src/lib/embedder.ts.
env.cacheDir = path.join(process.cwd(), ".cache", "models");

await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "fp32" });
console.log("AI model is ready in .cache/models");