import { baseApi } from '../../core/api/baseApi.js';
import type {
  OpportunityDetail,
  OpportunitySearchResponse,
  SearchOpportunitiesParams,
} from '../../generated/model/index.js';
import { searchQueryGenerator } from '../../utils/searchQueryGenerator.js';

const OPPORTUNITIES_PAGE_SIZE = 30;

const opportunitiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOpportunitiesSearch: builder.query<
      OpportunitySearchResponse,
      SearchOpportunitiesParams
    >({
      query: (params) =>
        `/opportunities/search?${searchQueryGenerator(params)}`,
    }),
    getOpportunitiesList: builder.infiniteQuery<
      OpportunitySearchResponse,
      void,
      number
    >({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: (lastPage, _allPages, lastOffset) => {
          const nextOffset = lastOffset + OPPORTUNITIES_PAGE_SIZE;
          return nextOffset < lastPage.total ? nextOffset : undefined;
        },
      },
      query: ({ pageParam }) =>
        `/opportunities/search?${searchQueryGenerator({
          limit: OPPORTUNITIES_PAGE_SIZE,
          offset: pageParam,
        })}`,
    }),
    getOpportunityDetail: builder.query<OpportunityDetail, string>({
      query: (id) => `/opportunities/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Opportunities', id }],
    }),
  }),
});

export const {
  useGetOpportunitiesListInfiniteQuery,
  useGetOpportunityDetailQuery,
  useGetOpportunitiesSearchQuery,
} = opportunitiesApi;
