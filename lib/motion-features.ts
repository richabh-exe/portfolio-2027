/**
 * Motion's animation and gesture features, loaded after hydration via
 * <LazyMotion> in components/providers.tsx. Components use `m.*`, which
 * render immediately and start animating once this chunk arrives.
 * domAnimation covers animate, exit, variants, hover, tap and focus.
 */
import { domAnimation } from "motion/react";

export default domAnimation;
