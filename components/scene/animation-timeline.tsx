
"use client";

import {
  createContext,
  createElement,
  useContext,
  useRef,
  type ReactNode,
  type MutableRefObject,
} from "react";

import { useFrame } from "@react-three/fiber";

// ============================================================
// TYPES
// ============================================================

export interface AnimationTimelineData {
  elapsed: number;
  active: boolean;
  trigger: number;
}

type AnimationTimelineRef =
  MutableRefObject<AnimationTimelineData>;

interface AnimationTimelineProviderProps {
  trigger: number;
  children?: ReactNode;
}

// ============================================================
// CONTEXT
// ============================================================

const AnimationTimelineContext =
  createContext<AnimationTimelineRef | null>(null);

// ============================================================
// TIMELINE PROVIDER
// ============================================================

export function AnimationTimelineProvider({
  trigger,
  children,
}: AnimationTimelineProviderProps) {
  const timeline = useRef<AnimationTimelineData>({
    elapsed: 0,
    active: false,
    trigger,
  });

  const startTime = useRef<number | null>(null);
  const previousTrigger = useRef(trigger);
  const initialized = useRef(false);

  // ==========================================================
  // GLOBAL ANIMATION CLOCK
  // ==========================================================

  useFrame((state) => {
    const currentTime = state.clock.elapsedTime;

    // --------------------------------------------------------
    // AUTOMATIC START ON FIRST MOUNT
    // --------------------------------------------------------

    if (!initialized.current) {
      initialized.current = true;

      startTime.current = currentTime;

      previousTrigger.current = trigger;

      timeline.current = {
        elapsed: 0,
        active: true,
        trigger,
      };

      return;
    }

    // --------------------------------------------------------
    // RESTART WHEN USER CLICKS
    // --------------------------------------------------------

    if (trigger !== previousTrigger.current) {
      previousTrigger.current = trigger;

      startTime.current = currentTime;

      timeline.current.elapsed = 0;
      timeline.current.active = true;
      timeline.current.trigger = trigger;

      return;
    }

    // --------------------------------------------------------
    // UPDATE ELAPSED TIME
    // --------------------------------------------------------

    if (startTime.current !== null) {
      timeline.current.elapsed =
        currentTime - startTime.current;

      timeline.current.active = true;
    }
  });

  return createElement(
    AnimationTimelineContext.Provider,
    {
      value: timeline,
      children,
    }
  );
}

// ============================================================
// TIMELINE HOOK
// ============================================================

export function useAnimationTimeline(): AnimationTimelineRef {
  const context = useContext(AnimationTimelineContext);

  if (!context) {
    throw new Error(
      "useAnimationTimeline must be used inside AnimationTimelineProvider."
    );
  }

  return context;
}
