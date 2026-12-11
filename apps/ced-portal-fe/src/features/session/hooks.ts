import { useCallback } from 'react';
import { hasStatus } from '../../core/api/baseApi';
import { clearSession, setCredentials } from '../../core/auth/authSlice';
import { useToast } from '../../contexts';
import { useAppDispatch } from '../../hooks/store';
import { useLazyGetSessionQuery, useLogoutMutation } from './api';

const SELFCARE_LOGOUT_URL = 'https://selfcare.pagopa.it/auth/logout';

export function useAuthorize() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const [trigger, result] = useLazyGetSessionQuery();

  const authorize = useCallback(
    async (id: string) => {
      const response = await trigger(id).unwrap();

      const { session_token, ...rest } = response;

      dispatch(
        setCredentials({
          token: session_token,
          user: rest,
        }),
      );

      showToast('Session restored', 'success');
      return response;
    },
    [dispatch, showToast, trigger],
  );

  return {
    authorize,
    ...result,
  };
}

export function useLogout(onError: () => void) {
  const dispatch = useAppDispatch();
  const [logout] = useLogoutMutation();
  const { showToast } = useToast();

  return async () => {
    const result = await logout();

    if ('error' in result && !hasStatus(result.error, 401)) {
      onError();
      showToast("Errore durante l'uscita dal portale", 'error');
      return;
    }

    dispatch(clearSession());
    window.location.replace(SELFCARE_LOGOUT_URL);
  };
}
