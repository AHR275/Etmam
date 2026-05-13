// import ENV from "../../middleware/config.js";
import {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";

import lottie from "lottie-web";

const LottiePlayer = forwardRef(function LottiePlayer(
  {
    animation = {
      src: null,
      playing: false,
      loop: true,
    },
    autoplay = true,
    speed = 1,
    resetOnStop = false,
    style: propStyle,
    className: propClassName,
    onComplete,
    onError,
  },
  ref
) {
  const containerRef = useRef(null);
  const animationRef = useRef(null);

  // Extract from animation prop
  const {
    src,
    playing = false,
    loop = true,
    style: animationStyle = {},  // Extract style from animation
    className: animationClassName,  // Extract className from animation
  } = animation || {};

  // Merge styles: animationStyle then propStyle (propStyle overrides)
  const mergedStyle = {
    display: "inline-block",
    lineHeight: 0,
    ...animationStyle,
    ...propStyle,
  };

  // Merge classNames
  const mergedClassName = [animationClassName, propClassName]
    .filter(Boolean)
    .join(' ');

  // ─────────────────────────────────────────────
  // Helper: Try to load from multiple paths
  // ─────────────────────────────────────────────
  const loadAnimationData = async (source) => {
    // If it's already an object (imported JSON), return it directly
    if (typeof source === 'object' && source !== null) {
      return source;
    }

    // If it's a string, try multiple paths
    if (typeof source === 'string') {
      const pathsToTry = [
        source,
        `/src/assets/anim/${source.split('/').pop()}`,
        `/assets/anim/${source.split('/').pop()}`,
        // `${ENV.VITE_API_URL}src/assets/anim/${source.split('/').pop()}`,
      ];

      const uniquePaths = [...new Set(pathsToTry)];

      for (const path of uniquePaths) {
        try {
          const response = await fetch(path);
          if (response.ok) {
            const data = await response.json();
            return data;
          }
        } catch (err) {
          console.log(`Failed to load from ${path}, trying next...`);
        }
      }

      throw new Error(`Could not load animation from any path: ${source}`);
    }

    throw new Error(`Invalid src type: ${typeof src}`);
  };

  // ─────────────────────────────────────────────
  // Imperative controls
  // ─────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    play: () => animationRef.current?.play(),
    pause: () => animationRef.current?.pause(),
    stop: () => animationRef.current?.stop(),
    setSpeed: (s) => animationRef.current?.setSpeed(s),
    destroy: () => animationRef.current?.destroy(),
  }));

  // ─────────────────────────────────────────────
  // Load animation
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || !src) return;

    let cancelled = false;

    const loadAnimation = async () => {
      try {
        const animationData = await loadAnimationData(src);

        if (cancelled) return;

        animationRef.current?.destroy();

        animationRef.current = lottie.loadAnimation({
          container: containerRef.current,
          renderer: "svg",
          loop,
          autoplay: false,
          animationData,
        });

        animationRef.current.setSpeed(speed);

        if (onComplete) {
          animationRef.current.addEventListener("complete", onComplete);
        }

        if (playing) {
          animationRef.current.play();
        } else {
          animationRef.current.goToAndStop(0, true);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("[LottiePlayer]", err);
          onError?.(err);
        }
      }
    };

    loadAnimation();

    return () => {
      cancelled = true;
      animationRef.current?.destroy();
      animationRef.current = null;
    };
  }, [src, loop]);

  // ─────────────────────────────────────────────
  // Handle play state
  // ─────────────────────────────────────────────
  useEffect(() => {
    const anim = animationRef.current;
    if (!anim) return;

    if (playing) {
      anim.play();
    } else {
      if (resetOnStop) {
        anim.stop();
      } else {
        anim.pause();
      }
    }
  }, [playing, resetOnStop]);

  // ─────────────────────────────────────────────
  // Speed updates
  // ─────────────────────────────────────────────
  useEffect(() => {
    animationRef.current?.setSpeed(speed);
  }, [speed]);

  if (!src) return null;

  return (
    <div
      ref={containerRef}
      className={mergedClassName}
      style={mergedStyle}
      aria-hidden="true"
    />
  );
});

export default LottiePlayer;