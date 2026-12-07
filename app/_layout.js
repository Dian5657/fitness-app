import { useEffect, useState } from "react";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { supabase } from "../lib/supabase";

export default function RootLayout() {
  const [session, setSession] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session: currentSession } }) => {
        if (!isMounted) return;
        setSession(currentSession);
        setInitialized(true);
      })
      .catch(() => {
        if (!isMounted) return;
        setInitialized(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setInitialized(true);

      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecovery(true);
      } else if (event === "USER_UPDATED" || event === "SIGNED_OUT") {
        setPasswordRecovery(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!initialized || !navigationState?.key) return;

    const inLogin = segments[0] === "login";
    const inReset = segments[0] === "reset";

    if (passwordRecovery) {
      setPasswordRecovery(false);
      if (!inReset) {
        router.replace("/reset");
      }
      return;
    }

    if (!session && !inLogin && !inReset) {
      router.replace("/login");
    } else if (session && inLogin) {
      router.replace("/");
    }
  }, [
    session,
    initialized,
    passwordRecovery,
    segments,
    navigationState?.key,
    router,
  ]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
