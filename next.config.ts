import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These ship native binaries, so Node must load them from node_modules.
  serverExternalPackages: ["@huggingface/transformers", "onnxruntime-node"],
};

export default nextConfig;