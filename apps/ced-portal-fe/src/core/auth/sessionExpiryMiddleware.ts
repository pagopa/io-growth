import { isRejectedWithValue, type Middleware } from '@reduxjs/toolkit';
import { hasStatus } from '../api/baseApi';
import { clearSession } from './authSlice';

export const sessionExpiryMiddleware: Middleware =
  ({ dispatch }) =>
  (next) =>
  (action) => {
    const result = next(action);

    if (isRejectedWithValue(action) && hasStatus(action.payload, 401)) {
      dispatch(clearSession());
    }

    return result;
  };
