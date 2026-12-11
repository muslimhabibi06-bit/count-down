import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { YouTubeSoundHandle, YouTubeSoundPlayer } from './audio/youtubeSoundPlayer';
import { CustomizeModal } from './components/CustomizeModal';
import {
  formatReleaseDate,
  getRemainingTime,
  LaunchConfig,
  loadLaunchConfig,
  saveLaunchConfig,
} from './utils/countdown';

const ISLAMIC_BG_IMAGE = '/src/assets/images/hero_sanctuary_arch_1796998351221.jpg';
const WEB_APP_URL = 'https://habibi-hub.netlify.app/';
const AUTO_SCROLL_DELAY_MS = 6000;

export default function App() {
  const [launchConfig, setLaunchConfig] = useState<LaunchConfig>(() => loadLaunchConfig());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [bgError, setBgError] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ytPlayingUnmuted, setYtPlayingUnmuted] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  const ytPlayerRef = useRef<YouTubeSoundHandle>(null);
  const googlePlayRef = useRef<HTMLElement>(null);
  const timerStageRef = useRef<HTMLElement>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const hasAutoScrolledRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Ensure initial load starts cleanly at the Islamic timer stage
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 1-second timer tick for digits
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const unlockYouTubeSound = useCallback(() => {
    if (!soundEnabledRef.current) return;
    ytPlayerRef.current?.playUnmuted();
  }, []);

  // Unlock YouTube sound on first click/tap/keypress anywhere if browser blocked unmuted autoplay
  useEffect(() => {
    const handleGesture = () => {
      if (!soundEnabledRef.current) return;
      if (!ytPlayerRef.current?.isPlayingUnmuted()) {
        ytPlayerRef.current?.playUnmuted();
      }
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  // Automatically scroll down to the Google Play section after 6 seconds
  useEffect(() => {
    if (hasAutoScrolledRef.current || isCustomizeOpen) return;

    const handleManualScroll = () => {
      if (window.scrollY > window.innerHeight * 0.45) {
        hasAutoScrolledRef.current = true;
      }
    };
    window.addEventListener('scroll', handleManualScroll, { passive: true });

    const timer = window.setTimeout(() => {
      if (!hasAutoScrolledRef.current && !isCustomizeOpen) {
        hasAutoScrolledRef.current = true;
        const targetTop = googlePlayRef.current?.offsetTop ?? window.innerHeight;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    }, AUTO_SCROLL_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', handleManualScroll);
    };
  }, [isCustomizeOpen]);

  const handleToggleSound = () => {
    if (!soundEnabled) {
      setSoundEnabled(true);
      soundEnabledRef.current = true;
      ytPlayerRef.current?.playUnmuted();
      return;
    }

    if (!ytPlayingUnmuted) {
      ytPlayerRef.current?.playUnmuted();
      return;
    }

    setSoundEnabled(false);
    soundEnabledRef.current = false;
    ytPlayerRef.current?.mute();
  };

  const handleSaveConfig = (nextConfig: LaunchConfig) => {
    setLaunchConfig(nextConfig);
    saveLaunchConfig(nextConfig);
  };

  const scrollToGooglePlay = () => {
    hasAutoScrolledRef.current = true;
    const targetTop = googlePlayRef.current?.offsetTop ?? window.innerHeight;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const scrollToTimer = () => {
    hasAutoScrolledRef.current = true;
    const targetTop = timerStageRef.current?.offsetTop ?? 0;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const remaining = getRemainingTime(launchConfig.targetIso, nowMs);
  const mo = String(remaining.months).padStart(2, '0');
  const d = String(remaining.days).padStart(2, '0');
  const h = String(remaining.hours).padStart(2, '0');
  const m = String(remaining.minutes).padStart(2, '0');
  const s = String(remaining.seconds).padStart(2, '0');

  const segments = [
    { value: mo, label: 'MONTHS' },
    { value: d, label: 'DAYS' },
    { value: h, label: 'HOURS' },
    { value: m, label: 'MINUTES' },
    { value: s, label: 'SECONDS' },
  ];

  return (
    <div className="bg-[#050C0A] text-[#F4EFE6]">
      {/* Sound source exclusively from https://www.youtube.com/shorts/BXkyQS9hUMs */}
      <YouTubeSoundPlayer ref={ytPlayerRef} onPlaybackChange={setYtPlayingUnmuted} />

      {/* Section 1: Pure Atmospheric Countdown Timer with Islamic Architectural Backdrop */}
      <section
        ref={timerStageRef}
        id="timer-stage"
        onClick={unlockYouTubeSound}
        className="relative w-full h-screen min-h-[600px] overflow-hidden flex items-center justify-center"
      >
        {/* Islamic Architectural Background Layer */}
        <div className="absolute inset-0 z-0">
          {!bgError ? (
            <img
              src={ISLAMIC_BG_IMAGE}
              alt="Islamic courtyard arches at night"
              referrerPolicy="no-referrer"
              onError={() => setBgError(true)}
              className="w-full h-full object-cover object-center scale-[1.02] brightness-[0.55] contrast-[1.08]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#071612] via-[#040B09] to-[#030706]" />
          )}

          {/* Moody cinema vignette + deep emerald atmospheric tint */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#040B09]/70 via-[#05120E]/45 to-[#040A08]/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,65,48,0.18)_0%,rgba(3,8,7,0.78)_75%)]" />
        </div>

        {/* Centered Dramatic Countdown Typography */}
        <div className="relative z-10 px-4 sm:px-8 text-center select-none">
          <p className="text-xs sm:text-sm md:text-base font-semibold tracking-[0.28em] text-[#E6ECE8]/90 uppercase mb-4 sm:mb-6">
            HABIBI IS COMING
          </p>

          <div
            className="flex items-start justify-center gap-1.5 sm:gap-3 md:gap-4"
            aria-label="Time remaining until Habibi releases on Google Play"
          >
            {segments.map((seg, idx) => (
              <div key={seg.label} className="flex items-start gap-1.5 sm:gap-3 md:gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className="font-sans font-semibold tabular-nums tracking-[0.06em] text-[#F8FAF9] text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-none"
                    style={{ textShadow: '0 0 28px rgba(240, 253, 244, 0.3)' }}
                  >
                    {seg.value}
                  </span>
                  <span className="mt-2.5 sm:mt-3 text-[9px] sm:text-[11px] font-medium tracking-[0.22em] text-[#B8C7C0]/80">
                    {seg.label}
                  </span>
                </div>

                {idx < segments.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="font-sans font-semibold text-[#F8FAF9]/85 text-2xl sm:text-4xl md:text-5xl lg:text-6xl leading-none pt-0.5"
                    style={{ textShadow: '0 0 22px rgba(240, 253, 244, 0.25)' }}
                  >
                    :
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Discreet Bottom Controls */}
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 sm:gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleToggleSound}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#081310]/85 border border-white/15 hover:border-[#E2B94B]/60 text-xs font-medium text-[#E8EFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#E2B94B]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#7B8E86]" aria-hidden="true" />
            )}
            <span>
              {!soundEnabled
                ? 'Sound Muted'
                : ytPlayingUnmuted
                ? 'Sound On'
                : 'Enable Sound'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              hasAutoScrolledRef.current = true;
              setIsCustomizeOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#081310]/85 border border-white/15 hover:border-[#E2B94B]/60 text-xs font-medium text-[#C5D3CC] hover:text-[#F8FAF9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#E2B94B]" aria-hidden="true" />
            <span>Set Date</span>
          </button>

          <button
            type="button"
            onClick={scrollToGooglePlay}
            aria-label="Scroll to Google Play release details"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#081310]/85 border border-white/15 hover:border-[#E2B94B]/60 text-[#E2B94B] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Section 2: Google Play Release Showcase */}
      <section
        ref={googlePlayRef}
        id="google-play"
        className="min-h-screen border-t border-[#14251E] bg-[#050C0A] flex items-center py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Release Statement & Google Play Store Badge */}
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium text-[#E2B94B] mb-3">
              Google Play · Closed Testing
            </p>

            <h1
              className="font-display font-semibold tracking-tight text-[#F4EFE6] leading-[1.06]"
              style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
            >
              Download Habibi from Google Play soon.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#B8C7C0] leading-relaxed max-w-xl">
              Habibi is completing Google Play’s closed testing phase before public release. When the countdown reaches zero on{' '}
              <span className="text-[#F4EFE6] font-medium">
                {formatReleaseDate(launchConfig.targetIso)}
              </span>
              , the Android app opens to everyone on the Play Store.
            </p>

            {/* Tabular Countdown Strip */}
            <div className="mt-8 py-5 border-y border-[#172B22] grid grid-cols-5 gap-3 sm:gap-4 max-w-lg">
              {segments.map((item) => (
                <div key={item.label}>
                  <span className="block font-mono tabular-nums text-xl sm:text-3xl font-semibold text-[#E2B94B]">
                    {item.value}
                  </span>
                  <span className="mt-1 block text-[10px] sm:text-xs text-[#8FA39A]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Official-Style Google Play Coming Soon Badge + Web Preview */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div
                className="inline-flex items-center gap-3.5 px-5 py-3 rounded-xl bg-[#0A1612] border border-[#1E382D] select-none"
                aria-label="Coming soon on Google Play"
              >
                <svg
                  width="26"
                  height="28"
                  viewBox="0 0 28 30"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M1.4 1.3C1.1 1.6 0.9 2.2 0.9 2.9V27.1C0.9 27.8 1.1 28.4 1.4 28.7L1.5 28.8L15.1 15.2V14.8L1.5 1.2L1.4 1.3Z"
                    fill="#38BDF8"
                  />
                  <path
                    d="M19.6 19.7L15.1 15.2V14.8L19.6 10.3L19.7 10.4L25.1 13.5C26.6 14.3 26.6 15.7 25.1 16.5L19.7 19.6L19.6 19.7Z"
                    fill="#E2B94B"
                  />
                  <path
                    d="M19.7 19.6L15.1 15L1.4 28.7C1.9 29.2 2.8 29.3 3.7 28.8L19.7 19.6Z"
                    fill="#F87171"
                  />
                  <path
                    d="M19.7 10.4L3.7 1.2C2.8 0.7 1.9 0.8 1.4 1.3L15.1 15L19.7 10.4Z"
                    fill="#34D399"
                  />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[11px] font-medium text-[#9CB0A7]">
                    Coming Soon on
                  </span>
                  <span className="block text-base font-semibold text-[#F4EFE6] tracking-tight">
                    Google Play
                  </span>
                </div>
              </div>

              <a
                href={WEB_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#E2B94B] text-[#050C0A] hover:bg-[#ECC864] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Web Preview</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={scrollToTimer}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-[#1E382D] text-sm font-medium text-[#B8C7C0] hover:text-[#F4EFE6] hover:border-[#E2B94B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4 text-[#E2B94B]" aria-hidden="true" />
                <span>Back to Timer</span>
              </button>
            </div>
          </div>

          {/* Right Column: Google Play Store Listing Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#0A1612] border border-[#183026] rounded-2xl p-6 sm:p-8">
              <div className="flex items-start gap-4 pb-6 border-b border-[#162B22]">
                <div className="w-16 h-16 rounded-2xl bg-[#050C0A] border border-[#224234] flex items-center justify-center shrink-0">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 36 36"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 5C11.9 5 7 9.9 7 16V30H12.5V16C12.5 13 15 10.5 18 10.5C21 10.5 23.5 13 23.5 16V30H29V16C29 9.9 24.1 5 18 5Z"
                      stroke="#E2B94B"
                      strokeWidth="2"
                    />
                    <path
                      d="M21.2 14.2C19.3 14.2 17.8 15.7 17.8 17.6C17.8 19.5 19.3 21 21.2 21C22.1 21 22.9 20.6 23.5 20C22.9 21.7 21.3 22.8 19.4 22.8C16.9 22.8 14.9 20.8 14.9 18.3C14.9 15.8 16.9 13.8 19.4 13.8C20.1 13.8 20.7 14 21.2 14.2Z"
                      fill="#E2B94B"
                    />
                  </svg>
                </div>

                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-semibold text-[#F4EFE6]">
                    Habibi Sanctuary
                  </h2>
                  <p className="text-xs sm:text-sm text-[#E2B94B] mt-0.5">
                    Aloha Group × Firdaws Charity
                  </p>
                  <p className="mt-1.5 text-xs text-[#8FA39A]">
                    Android · Offline-First · Closed Testing
                  </p>
                </div>
              </div>

              <div className="py-6 space-y-3 text-sm text-[#B8C7C0]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#8FA39A]">Release Track</span>
                  <span className="font-medium text-[#F4EFE6]">Google Play Production</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#8FA39A]">Current Phase</span>
                  <span className="font-medium text-[#E2B94B]">Closed Testing</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#8FA39A]">Inside Habibi</span>
                  <span className="font-medium text-[#F4EFE6]">Quran · Hadith · Prayer</span>
                </div>
              </div>

              <div className="pt-5 border-t border-[#162B22]">
                <div className="w-full py-3 px-4 rounded-xl bg-[#050C0A] border border-[#1E382D] text-center text-sm font-medium text-[#9CB0A7]">
                  Google Play Install Unlocks at Zero
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CustomizeModal
        isOpen={isCustomizeOpen}
        config={launchConfig}
        onClose={() => setIsCustomizeOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
