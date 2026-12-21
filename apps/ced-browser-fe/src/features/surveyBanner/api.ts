import { baseApi } from '../../core/api/baseApi.js';

type SurveyBannerDismissalResponse = {
  isDismissed: boolean;
};

const surveyBannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSurveyBannerDismissal: builder.query<
      SurveyBannerDismissalResponse,
      void
    >({
      query: () => '/survey-banner/dismissal',
      providesTags: ['SurveyBanner'],
    }),
    dismissSurveyBanner: builder.mutation<SurveyBannerDismissalResponse, void>({
      query: () => ({
        url: '/survey-banner/dismissal',
        method: 'PATCH',
      }),
      invalidatesTags: ['SurveyBanner'],
    }),
  }),
});

export const {
  useDismissSurveyBannerMutation,
  useGetSurveyBannerDismissalQuery,
} = surveyBannerApi;
