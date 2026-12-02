import type {NextConfig} from "next";
import {PHASE_DEVELOPMENT_SERVER} from "next/constants";

// The local development tunnel forwards a different host than the browser origin.
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return {};
  return {
    experimental: {
      serverActions: {allowedOrigins: ["localhost:3000"]},
    },
  };
}
