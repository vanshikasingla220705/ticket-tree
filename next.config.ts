import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These ship native binaries, so Node must load them from node_modules.
  serverExternalPackages: ["@huggingface/transformers", "onnxruntime-node"],

  // Vercel uploads only the files it thinks a route needs. Add the ones it misses.
  outputFileTracingIncludes: {
    "/api/tickets": [
      "./.cache/models/**/*",
      "./node_modules/onnxruntime-node/package.json",
      "./node_modules/onnxruntime-node/dist/**/*",
      "./node_modules/onnxruntime-node/bin/napi-v*/linux/x64/*",
      "./node_modules/onnxruntime-common/**/*",
    ],
  },
};

export default nextConfig;