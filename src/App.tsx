import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import i18n from '@/i18n';
import type { Language, Route } from '@/types';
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

type ActiveSheet = 'none' | 'settings' | 'reconfigure' | 'feedback';
type TransitionDirection = 'forward' | 'back' | 'fade';

function isPrivacyHash(hash: string): boolean {
  const normalized = hash.replace(/^#\/?/, '').toLowerCase();
  return normalized === 'privacy' || normalized === 'legal';
}

const FALLBACK_ANIMATION: Record<TransitionDirection, string> = {
  forward: 'animate-screen-forward',
  back: 'animate-screen-back',
  fade: 'animate-screen-fade',
};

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
  const lang = (navigator.language ?? '').toLowerCase();
  if (lang.startsWith('ca')) return 'ca';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('de')) return 'de';
  return 'en';
}

export default function App() {
  const language = useTreatmentStore((s) => s.language);
  const onboardingComplete = useTreatmentStore((s) => s.onboardingComplete);

  const initialPrivacy = isPrivacyHash(window.location.hash);
  const [splashDone, setSplashDone] = useState(initialPrivacy);
  const [route, setRoute] = useState<Route>(
    initialPrivacy ? 'privacy' : onboardingComplete ? 'home' : 'wizard',
  );
  const routeRef = useRef<Route>(route);
  routeRef.current = route;
  const returnRouteRef = useRef<Route>(onboardingComplete ? 'home' : 'wizard');
  const [transitionDir, setTransitionDir] = useState<TransitionDirection>('fade');
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [feedbackAutoOpened, setFeedbackAutoOpened] = useState(false);
  const isFirstRoute = useRef(true);
  const feedbackCheckedRef = useRef(false);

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
        runScreenTransition('forward', () => {
          setTransitionDir('forward');
          setRoute('privacy');
        });
      } else if (routeRef.current === 'privacy') {
        const target =
          returnRouteRef.current === 'privacy'
            ? onboardingComplete
              ? 'home'
              : 'wizard'
            : returnRouteRef.current;
        runScreenTransition('back', () => {
          setTransitionDir('back');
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
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [splashDone]);

  useEffect(() => {
    void i18n.changeLanguage(language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!splashDone || route !== 'home' || !onboardingComplete || feedbackCheckedRef.current) return;
    feedbackCheckedRef.current = true;
    const nextFeedback = useTreatmentStore.getState().incrementFeedbackOpenCount();
    if (shouldAutoOpenFeedback(nextFeedback)) {
      setFeedbackAutoOpened(true);
      setActiveSheet('feedback');
    }
  }, [splashDone, route, onboardingComplete]);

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
    navigateTo('cycle', 'forward');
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
      screen = <CycleSessionScreen onExit={() => navigateTo('home', 'back')} />;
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
              'back',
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
        onOpenLegal={() => navigateTo('privacy', 'forward')}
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
        onOpenPrivacy={() => navigateTo('privacy', 'forward')}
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
