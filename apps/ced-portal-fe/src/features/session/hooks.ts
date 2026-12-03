import { useCallback } from 'react';
import { setCredentials } from '../../core/auth/authSlice';
import { useToast } from '../../contexts';
import { useAppDispatch } from '../../hooks/store';
import { useLazyGetSessionQuery } from './api';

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

export function useLogout() {
  return useCallback(() => {
    // TODO: call the BE logout API (in development) here. Redirect even if it
    // fails.

    window.location.replace(SELFCARE_LOGOUT_URL);
  }, []);
}
