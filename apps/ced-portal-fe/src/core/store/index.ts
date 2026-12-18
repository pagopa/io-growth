import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../api/baseApi';
import { authReducer, clearSession, setCredentials } from '../auth/authSlice';
import { sessionExpiryMiddleware } from '../auth/sessionExpiryMiddleware';
import type { AuthState } from '../auth/types';
import { locationReducer } from '../../features/location/locationSlice';
import { websiteReducer } from '../../features/website/websiteSlice';
import { benefitFiltersReducer } from '../../features/benefitsFilters/benefitFiltersSlice';
import { opportunityCreationReducer } from '../../features/opportunityCreation/opportunityCreationSlice';
import { placesReducer } from '../../features/places/placesSlice';

const AUTH_STORAGE_KEY = 'ced-portal-auth';

const loadPersistedAuthState = (): AuthState | undefined => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  const rawAuthState = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawAuthState) {
    return undefined;
  }

  try {
    const parsedState = JSON.parse(rawAuthState) as AuthState;
    if (!parsedState?.token || !parsedState?.user) {
      return undefined;
    }
    return parsedState;
  } catch {
    return undefined;
  }
};

export const store = configureStore({
  preloadedState: {
    auth: loadPersistedAuthState() ?? { token: null, user: null },
  },
  reducer: {
    auth: authReducer,
    places: placesReducer,
    location: locationReducer,
    website: websiteReducer,
    benefitFilters: benefitFiltersReducer,
    opportunityCreation: opportunityCreationReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware, sessionExpiryMiddleware),
});

let lastAuthState = store.getState().auth;

store.subscribe(() => {
  if (typeof window === 'undefined') {
    return;
  }

  const authState = store.getState().auth;
  if (authState === lastAuthState) {
    return;
  }
  lastAuthState = authState;

  if (authState.token && authState.user) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === AUTH_STORAGE_KEY) {
      const authState = loadPersistedAuthState();
      if (authState) {
        store.dispatch(setCredentials(authState));
        window.location.reload();
      } else {
        store.dispatch(clearSession());
      }
    }
  });
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
