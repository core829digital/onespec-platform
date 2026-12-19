"use client";

import { MotionConfig } from "framer-motion";
import type { ComponentType } from "react";

/**
 * "Respect the person's reduced-motion setting" for the components that use framer-motion. It used to wrap the whole app, which put the
 * 110 KB animation library on every page (login and the embedded widget included); now only the screens that really animate pay for it.
 */
export function withMotionScope<P extends object>(Inner: ComponentType<P>): ComponentType<P> {
  function WithMotionScope(props: P) {
    return (
      <MotionConfig reducedMotion="user">
        <Inner {...props} />
      </MotionConfig>
    );
  }
  WithMotionScope.displayName = `WithMotionScope(${Inner.displayName ?? Inner.name ?? "Component"})`;
  return WithMotionScope;
}
