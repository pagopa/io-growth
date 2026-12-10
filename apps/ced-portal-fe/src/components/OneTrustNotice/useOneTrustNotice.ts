import { useEffect, useState } from 'react';
import { ONETRUST_SCRIPT, getOneTrustNoticeUrl } from './constants';

type OneTrustNoticeApi = {
  Initialized: Promise<unknown>;
  LoadNotices: (noticeUrls: Array<string>) => Promise<unknown>;
};

declare global {
  interface Window {
    OneTrust?: { NoticeApi?: OneTrustNoticeApi };
  }
}

type OneTrustNoticeStatus = 'loading' | 'ready' | 'error';

let noticeApiPromise: Promise<OneTrustNoticeApi> | undefined;

// Injected on demand so that only the legal pages load the third-party script.
// The promise is shared by every mount and reset on failure to allow a retry.
const loadNoticeApi = () => {
  if (noticeApiPromise) {
    return noticeApiPromise;
  }

  noticeApiPromise = new Promise<OneTrustNoticeApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.id = ONETRUST_SCRIPT.id;
    script.src = ONETRUST_SCRIPT.src;
    script.setAttribute('settings', ONETRUST_SCRIPT.settings);
    script.onload = () => {
      const noticeApi = window.OneTrust?.NoticeApi;
      if (noticeApi) {
        resolve(noticeApi);
      } else {
        reject(new Error('OneTrust NoticeApi is not available'));
      }
    };
    script.onerror = () =>
      reject(new Error('OneTrust notice script failed to load'));
    document.body.appendChild(script);
  }).catch((error: unknown) => {
    document.getElementById(ONETRUST_SCRIPT.id)?.remove();
    noticeApiPromise = undefined;
    throw error;
  });

  return noticeApiPromise;
};

export const useOneTrustNotice = (noticeId: string) => {
  const [status, setStatus] = useState<OneTrustNoticeStatus>('loading');

  useEffect(() => {
    let isMounted = true;
    setStatus('loading');

    loadNoticeApi()
      .then(async (noticeApi) => {
        await noticeApi.Initialized;
        if (!isMounted) {
          return;
        }
        await noticeApi.LoadNotices([getOneTrustNoticeUrl(noticeId)]);
        if (isMounted) {
          setStatus('ready');
        }
      })
      .catch(() => {
        if (isMounted) {
          setStatus('error');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [noticeId]);

  return status;
};
