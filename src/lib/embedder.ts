import path from "node:path";
import { env, pipeline, type FeatureExtractionPipeline } from "@huggingface/transformers";

export type Embed = (texts: string[]) => Promise<number[][]>;

env.cacheDir = path.join(process.cwd(), ".cache", "models");

let extractor: Promise<FeatureExtractionPipeline> | undefined;

function loadModel() {
  // Full precision, so scores match the original Python project.
  extractor ??= pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "fp32" }).catch(
    (error: unknown) => {
      extractor = undefined; // Let the next request try the download again.
      throw error;
    },
  );
  return extractor;
}

/** Turns each phrase into 384 numbers that capture its meaning. */
export const embed: Embed = async (texts) => {
  const model = await loadModel();
  const vectors: number[][] = [];
  // One at a time, so a phrase's vector never depends on what it was sent with.
  for (const text of texts) {
    const output = await model(text, { pooling: "mean", normalize: true });
    vectors.push(Array.from(output.data as Float32Array));
  }
  return vectors;
};