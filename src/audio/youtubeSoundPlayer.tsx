import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export const YOUTUBE_CLOCK_VIDEO_ID = 'BXkyQS9hUMs';

export interface YouTubeSoundHandle {
  playUnmuted: () => void;
  mute: () => void;
  isPlayingUnmuted: () => boolean;
}

interface YouTubeSoundPlayerProps {
  onPlaybackChange?: (playingUnmuted: boolean) => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTWindow extends Window {
  YT?: {
    Player: new (
      el: HTMLElement | string,
      options: {
        videoId: string;
        playerVars?: Record<string, string | number>;
        events?: {
          onReady?: (e: { target: YTPlayerInstance }) => void;
          onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        };
      }
    ) => YTPlayerInstance;
    PlayerState?: {
      ENDED: number;
      PLAYING: number;
      PAUSED: number;
    };
  };
  onYouTubeIframeAPIReady?: () => void;
}

let apiLoadPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  const win = window as YTWindow;
  if (win.YT && win.YT.Player) {
    return Promise.resolve();
  }
  if (apiLoadPromise) {
    return apiLoadPromise;
  }

  apiLoadPromise = new Promise<void>((resolve) => {
    const prevCallback = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      resolve();
    };

    const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return apiLoadPromise;
}

export const YouTubeSoundPlayer = forwardRef<YouTubeSoundHandle, YouTubeSoundPlayerProps>(
  function YouTubeSoundPlayer({ onPlaybackChange }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<YTPlayerInstance | null>(null);
    const wantsUnmutedRef = useRef(true);
    const onPlaybackChangeRef = useRef(onPlaybackChange);

    useEffect(() => {
      onPlaybackChangeRef.current = onPlaybackChange;
    }, [onPlaybackChange]);

    useEffect(() => {
      let destroyed = false;

      void loadYouTubeIframeApi().then(() => {
        if (destroyed || !containerRef.current) return;
        const win = window as YTWindow;
        if (!win.YT?.Player) return;

        playerRef.current = new win.YT.Player(containerRef.current, {
          videoId: YOUTUBE_CLOCK_VIDEO_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: YOUTUBE_CLOCK_VIDEO_ID,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (destroyed) return;
              const p = e.target;
              if (wantsUnmutedRef.current) {
                p.unMute();
                p.setVolume(100);
                p.playVideo();
                // Check shortly after whether browser permitted unmuted autoplay
                window.setTimeout(() => {
                  if (destroyed) return;
                  const state = p.getPlayerState?.();
                  const muted = p.isMuted?.();
                  if (state === 1 && !muted) {
                    onPlaybackChangeRef.current?.(true);
                  } else {
                    // Fallback to muted autoplay so stream is buffered and ready for instant unmute
                    p.mute();
                    p.playVideo();
                    onPlaybackChangeRef.current?.(false);
                  }
                }, 400);
              }
            },
            onStateChange: (e) => {
              if (destroyed) return;
              // Loop manually on ENDED (0) as extra guarantee
              if (e.data === 0) {
                e.target.playVideo();
              }
              const isPlayingUnmuted = e.data === 1 && !e.target.isMuted();
              onPlaybackChangeRef.current?.(isPlayingUnmuted);
            },
          },
        });
      });

      return () => {
        destroyed = true;
        playerRef.current?.destroy();
        playerRef.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({
      playUnmuted: () => {
        wantsUnmutedRef.current = true;
        const p = playerRef.current;
        if (!p) return;
        p.unMute();
        p.setVolume(100);
        p.playVideo();
        onPlaybackChangeRef.current?.(true);
      },
      mute: () => {
        wantsUnmutedRef.current = false;
        const p = playerRef.current;
        if (!p) return;
        p.mute();
        onPlaybackChangeRef.current?.(false);
      },
      isPlayingUnmuted: () => {
        const p = playerRef.current;
        if (!p) return false;
        return p.getPlayerState?.() === 1 && !p.isMuted?.();
      },
    }));

    return (
      <div
        className="fixed -left-[9999px] -top-[9999px] w-[200px] h-[200px] opacity-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div ref={containerRef} />
      </div>
    );
  }
);
