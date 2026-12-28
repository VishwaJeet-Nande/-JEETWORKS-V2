"use client";

/** Keeps a WebGL failure (blocked GPU, old device, lost driver) from taking the page down. */

import { Component, useEffect, useState, type ReactNode } from "react";

export const hasWebGL = () => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

export class SceneBoundary extends Component<{ children: ReactNode; onError?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Renders a 3D scene only when the browser can, and swallows its errors if it still fails. */
export default function WebGLGuard({ children }: { children: ReactNode }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(hasWebGL()), []);
  return supported ? <SceneBoundary>{children}</SceneBoundary> : null;
}
