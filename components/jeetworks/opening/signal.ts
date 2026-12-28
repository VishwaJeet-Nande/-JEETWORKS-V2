/**
 * Mutable state shared between the GSAP timeline (writer) and the WebGL scene (reader).
 * It is deliberately not React state: it changes every frame and must not re-render.
 * All progress values run from 0 to 1.
 */
export type Signal = {
  spark: number; // the void: first point of light
  portal: number; // gateway assembly
  fragments: number; // technical structures emerge
  converge: number; // structures feed the core
  pulse: number; // energy wave released at the reveal
  reveal: number; // the core opens to make way for the founder
  settle: number; // intro layout -> hero layout
  scroll: number; // hero scrolled out of view
  pointerX: number; // -1..1
  pointerY: number; // -1..1
  anchorX: number; // gateway centre, px from the hero's left edge
  anchorY: number; // gateway centre, px from the hero's top edge
  radius: number; // gateway radius, px
  playing: boolean;
};

export const createSignal = (): Signal => ({
  spark: 0,
  portal: 0,
  fragments: 0,
  converge: 0,
  pulse: 0,
  reveal: 0,
  settle: 0,
  scroll: 0,
  pointerX: 0,
  pointerY: 0,
  anchorX: 0,
  anchorY: 0,
  radius: 0,
  playing: false,
});

export const finalSignal = { spark: 1, portal: 1, fragments: 1, converge: 1, pulse: 0, reveal: 1, settle: 1 };
