import { baseApi } from '../../core/api/baseApi';
import { getLogoutUrl } from '../../generated/endpoints/auth/auth';
import type { AuthorizeResponse } from '../../generated/model';

const sessionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSession: builder.query<AuthorizeResponse, string>({
      query: (id) => `/authorize?id=${encodeURIComponent(id)}`,
      providesTags: ['Session'],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: getLogoutUrl(),
        method: 'POST',
      }),
    }),
  }),
});

export const { useLazyGetSessionQuery, useLogoutMutation } = sessionApi;
