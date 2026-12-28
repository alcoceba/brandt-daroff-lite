import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import i18n from '@/i18n';
import type { Language, Route } from '@/types';
import { DEFAULT_LANGUAGE, LANGUAGES } from '@/constants/languages';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { WizardScreen } from '@/screens/WizardScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { CycleSessionScreen } from '@/screens/CycleSessionScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { PrivacyScreen } from '@/screens/PrivacyScreen';
import { SettingsSheet } from '@/components/sheets/SettingsSheet';
import { ReconfigureSheet } from '@/components/sheets/ReconfigureSheet';
import { FeedbackSheet } from '@/components/sheets/FeedbackSheet';
import { AppLayout } from '@/layouts/AppLayout';
import { trackPageView } from '@/utils/analytics';
import { shouldAutoOpenFeedback } from '@/utils/feedback';
import { initPwaInstallListener } from '@/utils/pwaInstall';
import { registerAudioUnlock, unlockAudio } from '@/utils/sound';
import { applyTheme } from '@/utils/theme';

type ActiveSheet = 'none' | 'settings' | 'reconfigure' | 'feedback';
type TransitionDirection =
  | 'iris-in'
  | 'iris-out'
  | 'sheet-in'
  | 'sheet-out'
  | 'forward'
  | 'back'
  | 'fade';

function isPrivacyHash(hash: string): boolean {
  const normalized = hash.replace(/^#\/?/, '').toLowerCase();
  return normalized === 'privacy' || normalized === 'legal';
}

const FALLBACK_ANIMATION: Record<TransitionDirection, string> = {
  'iris-in': 'animate-screen-iris-in',
  'iris-out': 'animate-screen-iris-out',
  'sheet-in': 'animate-screen-sheet-in',
  'sheet-out': 'animate-screen-sheet-out',
  forward: 'animate-screen-forward',
  back: 'animate-screen-back',
  fade: 'animate-screen-fade',
};

function captureIrisOrigin() {
  const shell = document.querySelector('.app-shell');
  const trigger = document.querySelector('[data-iris-origin]');
  if (!shell || !trigger) return;
  const shellRect = shell.getBoundingClientRect();
  const btnRect = trigger.getBoundingClientRect();
  if (shellRect.width <= 0 || shellRect.height <= 0 || btnRect.width <= 0) return;

  const x = btnRect.left + btnRect.width / 2 - shellRect.left;
  const y = btnRect.top + btnRect.height / 2 - shellRect.top;
  const r = btnRect.width / 2;
  const maxX = Math.max(x, shellRect.width - x);
  const maxY = Math.max(y, shellRect.height - y);
  const rMax = Math.hypot(maxX, maxY) + 24;

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--iris-x', `${x.toFixed(1)}px`);
  rootStyle.setProperty('--iris-y', `${y.toFixed(1)}px`);
  rootStyle.setProperty('--iris-r', `${r.toFixed(1)}px`);
  rootStyle.setProperty('--iris-r-max', `${rMax.toFixed(1)}px`);
}

function supportsViewTransitions(): boolean {
  return (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    typeof document.startViewTransition === 'function'
  );
}

let activeViewTransition: { skipTransition?: () => void } | null = null;

function runScreenTransition(direction: TransitionDirection, update: () => void) {
  if (supportsViewTransitions()) {
    activeViewTransition?.skipTransition?.();
    document.documentElement.dataset.transition = direction;
    const transition = document.startViewTransition(() => flushSync(update));
    activeViewTransition = transition;
    transition?.finished?.finally(() => {
      if (activeViewTransition === transition) {
        activeViewTransition = null;
      }
      if (document.documentElement.dataset.transition === direction) {
        delete document.documentElement.dataset.transition;
      }
    });
    return;
  }
  update();
}

function detectLanguage(): Language {
  const primary = (navigator.language ?? '').toLowerCase().split(/[-_]/)[0];
  const matched = LANGUAGES.find((item) => item.code === primary);
  return matched ? matched.code : DEFAULT_LANGUAGE;
}

export default function App() {
  const language = useTreatmentStore((s) => s.language);
  const theme = useTreatmentStore((s) => s.theme);
  const onboardingComplete = useTreatmentStore((s) => s.onboardingComplete);

  const initialPrivacy = isPrivacyHash(window.location.hash);
  const [splashDone, setSplashDone] = useState(initialPrivacy);
  const [route, setRoute] = useState<Route>(
    initialPrivacy ? 'privacy' : onboardingComplete ? 'home' : 'wizard',
  );
  const routeRef = useRef<Route>(route);
  const returnRouteRef = useRef<Route>(onboardingComplete ? 'home' : 'wizard');
  const [transitionDir, setTransitionDir] = useState<TransitionDirection>('fade');
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [feedbackAutoOpened, setFeedbackAutoOpened] = useState(false);
  const isFirstRoute = useRef(true);
  const feedbackCheckedRef = useRef(false);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  const navigateTo = (next: Route, direction: TransitionDirection = 'forward') => {
    setActiveSheet('none');
    if (next === 'privacy' && route !== 'privacy') {
      returnRouteRef.current = route;
      if (!isPrivacyHash(window.location.hash)) {
        window.history.pushState(null, '', '#privacy');
      }
    } else if (route === 'privacy' && next !== 'privacy' && isPrivacyHash(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    runScreenTransition(direction, () => {
      setTransitionDir(direction);
      setRoute(next);
    });
  };

  useEffect(() => {
    const onHashChange = () => {
      if (isPrivacyHash(window.location.hash)) {
        setActiveSheet('none');
        setSplashDone(true);
        if (routeRef.current !== 'privacy') {
          returnRouteRef.current = routeRef.current;
        }
        runScreenTransition('sheet-in', () => {
          setTransitionDir('sheet-in');
          setRoute('privacy');
        });
      } else if (routeRef.current === 'privacy') {
        const target =
          returnRouteRef.current === 'privacy'
            ? onboardingComplete
              ? 'home'
              : 'wizard'
            : returnRouteRef.current;
        runScreenTransition('sheet-out', () => {
          setTransitionDir('sheet-out');
          setRoute(target);
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [onboardingComplete]);

  useEffect(() => {
    const cleanupAudio = registerAudioUnlock();
    const cleanupInstall = initPwaInstallListener();
    return () => {
      cleanupAudio();
      cleanupInstall();
    };
  }, []);

  useEffect(() => {
    if (splashDone) return;
    const timer = setTimeout(() => {
      runScreenTransition('fade', () => {
        setTransitionDir('fade');
        setSplashDone(true);
        if (routeRef.current === 'home' && onboardingComplete && !feedbackCheckedRef.current) {
          feedbackCheckedRef.current = true;
          const nextFeedback = useTreatmentStore.getState().incrementFeedbackOpenCount();
          if (shouldAutoOpenFeedback(nextFeedback)) {
            setFeedbackAutoOpened(true);
            setActiveSheet('feedback');
          }
        }
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [splashDone, onboardingComplete]);

  useEffect(() => {
    void i18n.changeLanguage(language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!splashDone) return;
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
      return;
    }
    const basePath = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
    trackPageView(`${basePath}/#${route}`, `Brandt-Daroff Timer — ${route}`);
  }, [route, splashDone]);

  const handleStartTimer = () => {
    unlockAudio();
    captureIrisOrigin();
    document.documentElement.style.setProperty('--vt-timer-glow', 'rgba(234, 179, 8, 0.22)');
    navigateTo('cycle', 'iris-in');
  };

  if (!splashDone) {
    return (
      <AppLayout hideFooter>
        <SplashScreen />
      </AppLayout>
    );
  }

  let screen: React.ReactNode;
  switch (route) {
    case 'wizard':
      screen = (
        <WizardScreen
          detectedLanguage={detectLanguage()}
          onDone={() => navigateTo('home', 'forward')}
        />
      );
      break;
    case 'cycle':
      screen = <CycleSessionScreen onExit={() => navigateTo('home', 'iris-out')} />;
      break;
    case 'privacy':
      screen = (
        <PrivacyScreen
          onBack={() =>
            navigateTo(
              returnRouteRef.current === 'privacy'
                ? onboardingComplete
                  ? 'home'
                  : 'wizard'
                : returnRouteRef.current,
              'sheet-out',
            )
          }
        />
      );
      break;
    case 'home':
    default:
      screen = (
        <HomeScreen
          onStartTimer={handleStartTimer}
          onEditConfig={() => setActiveSheet('reconfigure')}
          onOpenSettings={() => setActiveSheet('settings')}
        />
      );
  }

  const fallbackClass = supportsViewTransitions() ? '' : FALLBACK_ANIMATION[transitionDir];

  return (
    <>
      <AppLayout
        hideFooter={route === 'wizard' || route === 'cycle' || route === 'privacy'}
        showAmbientGlow={route !== 'cycle'}
        scrollResetKey={route}
        onOpenLegal={() => navigateTo('privacy', 'sheet-in')}
        onOpenFeedback={() => {
          setFeedbackAutoOpened(false);
          setActiveSheet('feedback');
        }}
      >
        <div key={route} className={`flex flex-1 flex-col ${fallbackClass}`}>
          {screen}
        </div>
      </AppLayout>
      <SettingsSheet
        open={activeSheet === 'settings'}
        onClose={() => setActiveSheet('none')}
        onFullReset={() => navigateTo('wizard', 'back')}
        onOpenPrivacy={() => navigateTo('privacy', 'sheet-in')}
      />
      <ReconfigureSheet
        open={activeSheet === 'reconfigure'}
        onClose={() => setActiveSheet('none')}
      />
      <FeedbackSheet
        open={activeSheet === 'feedback'}
        isAutoPrompt={feedbackAutoOpened}
        onClose={() => {
          setFeedbackAutoOpened(false);
          setActiveSheet('none');
        }}
      />
    </>
  );
}
