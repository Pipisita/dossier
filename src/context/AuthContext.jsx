import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { buildStarterPlan } from '../config/onboardingPresets';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    storageService.get('dossier_current_user', null)
  );

  const [accountsMap, setAccountsMap] = useState(() =>
    storageService.get('dossier_accounts_db', {})
  );

  useEffect(() => {
    storageService.set('dossier_current_user', user);
  }, [user]);

  useEffect(() => {
    storageService.set('dossier_accounts_db', accountsMap);
  }, [accountsMap]);

  const currentAccount = useMemo(() => {
    if (!user?.email) return null;
    return (
      accountsMap[user.email] || {
        onboardingCompleted: false,
        profile: {},
        subscription: { plan: 'free', trialEndsAt: null },
      }
    );
  }, [user, accountsMap]);

  const updateCurrentAccount = (updater) => {
    if (!user?.email) return;
    setAccountsMap((prev) => {
      const existing = prev[user.email] || {
        onboardingCompleted: false,
        profile: {},
        subscription: { plan: 'free', trialEndsAt: null },
      };
      return {
        ...prev,
        [user.email]: updater(existing),
      };
    });
  };

  const loginWithEmail = ({ email, name }) => {
    const cleanEmail = email.trim().toLowerCase();
    const displayName =
      name?.trim() || cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');

    const userObj = {
      id: `usr-${cleanEmail}`,
      email: cleanEmail,
      name: displayName || 'usuario',
      provider: 'email',
    };

    setUser(userObj);
    setAccountsMap((prev) => {
      if (prev[cleanEmail]) return prev;
      return {
        ...prev,
        [cleanEmail]: {
          onboardingCompleted: false,
          profile: {},
          subscription: { plan: 'free', trialEndsAt: null },
        },
      };
    });
  };

  const loginWithGoogle = () => {
    const demoEmail = 'priscila.dossier@gmail.com';
    const userObj = {
      id: `usr-${demoEmail}`,
      email: demoEmail,
      name: 'priscila',
      provider: 'google',
    };
    setUser(userObj);
    setAccountsMap((prev) => {
      if (prev[demoEmail]) return prev;
      return {
        ...prev,
        [demoEmail]: {
          onboardingCompleted: false,
          profile: {},
          subscription: { plan: 'free', trialEndsAt: null },
        },
      };
    });
  };

  const logout = () => {
    setUser(null);
  };

  const startFreeTrial = () => {
    const ends = new Date();
    ends.setDate(ends.getDate() + 7);
    updateCurrentAccount((acc) => ({
      ...acc,
      subscription: {
        plan: 'trial',
        trialEndsAt: ends.toISOString(),
      },
    }));
  };

  const cancelSubscription = () => {
    updateCurrentAccount((acc) => ({
      ...acc,
      subscription: {
        plan: 'free',
        trialEndsAt: null,
      },
    }));
  };

  const completeOnboarding = (answers, wantTrial = false) => {
    if (!user?.id) return;
    const plan = buildStarterPlan(answers);

    storageService.setForUser(user.id, 'dossier_habits_v2', plan.habits);
    storageService.setForUser(user.id, 'dossier_gym_routines', plan.routines);
    storageService.setForUser(user.id, 'dossier_kcal_goal', plan.kcalGoal);
    storageService.setForUser(user.id, 'dossier_height_cm', plan.heightCm);

    if (plan.initialWeight) {
      const todayStr = new Date().toISOString().slice(0, 10);
      storageService.setForUser(user.id, 'dossier_weight_logs', [
        { id: `w-${Date.now()}`, date: todayStr, weight: plan.initialWeight },
      ]);
    }

    const ends = new Date();
    ends.setDate(ends.getDate() + 7);

    updateCurrentAccount((acc) => ({
      ...acc,
      onboardingCompleted: true,
      profile: {
        focuses: answers.focuses,
        doesSport: answers.doesSport,
        sportType: answers.sportType,
        age: answers.age || null,
      },
      subscription: wantTrial
        ? { plan: 'trial', trialEndsAt: ends.toISOString() }
        : acc.subscription,
    }));
  };

  const updateProfile = (newPrefs, regenerateRoutine = false) => {
    updateCurrentAccount((acc) => ({
      ...acc,
      profile: {
        ...acc.profile,
        ...newPrefs,
      },
    }));

    if (regenerateRoutine && user?.id) {
      const plan = buildStarterPlan(newPrefs);
      storageService.setForUser(user.id, 'dossier_gym_routines', plan.routines);
    }
  };

  const updateUserName = (newName) => {
    if (!newName.trim() || !user) return;
    setUser((prev) => ({ ...prev, name: newName.trim().toLowerCase() }));
  };

  const isPlus = useMemo(() => {
    const sub = currentAccount?.subscription;
    if (!sub) return false;
    if (sub.plan === 'plus') return true;
    if (sub.plan === 'trial' && sub.trialEndsAt) {
      return new Date(sub.trialEndsAt) > new Date();
    }
    return false;
  }, [currentAccount]);

  const trialDaysLeft = useMemo(() => {
    const sub = currentAccount?.subscription;
    if (sub?.plan !== 'trial' || !sub.trialEndsAt) return 0;
    const diff = new Date(sub.trialEndsAt) - new Date();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [currentAccount]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userId: user?.id || 'guest',
        isAuthenticated: Boolean(user),
        loginWithEmail,
        loginWithGoogle,
        logout,
        onboardingCompleted: Boolean(currentAccount?.onboardingCompleted),
        completeOnboarding,
        updateProfile,
        profile: currentAccount?.profile || {},
        subscription: currentAccount?.subscription || { plan: 'free', trialEndsAt: null },
        isPlus,
        trialDaysLeft,
        startFreeTrial,
        cancelSubscription,
        updateUserName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}