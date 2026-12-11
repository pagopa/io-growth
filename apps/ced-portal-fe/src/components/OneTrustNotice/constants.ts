export const ONETRUST_NOTICE_IDS = {
  PRIVACY_POLICY: 'dae939fe-cd94-4b84-8a54-cf59077b4e9e',
  TERMS_OF_SERVICE: '52b77b13-7b3d-4c3d-9129-23e1a6af7e8e',
} as const;

const ONETRUST_API_BASE_URL =
  'https://privacyportal-de.onetrust.com/request/v1';

// The OneTrust script looks up its own tag by this id and reads the
// base64-encoded JSON in the `settings` attribute.
export const ONETRUST_SCRIPT = {
  id: 'otprivacy-notice-script',
  src: 'https://privacyportalde-cdn.onetrust.com/privacy-notice-scripts/otnotice-1.0.min.js',
  settings: btoa(
    JSON.stringify({
      callbackUrl: `${ONETRUST_API_BASE_URL}/privacyNotices/stats/views`,
      contentApiUrl: `${ONETRUST_API_BASE_URL}/enterprisepolicy/digitalpolicy/content`,
      metadataApiUrl: `${ONETRUST_API_BASE_URL}/enterprisepolicy/digitalpolicy/meta-data`,
    }),
  ),
};

const ONETRUST_NOTICES_BASE_URL =
  'https://privacyportalde-cdn.onetrust.com/storage-container/77f17844-04c3-4969-a11d-462ee77acbe1/privacy-notices';

export const getOneTrustNoticeUrl = (noticeId: string) =>
  `${ONETRUST_NOTICES_BASE_URL}/${noticeId}/published/privacynotice.json`;
