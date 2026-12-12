import mixpanel, { type Config, type Persistence } from 'mixpanel-browser';

import { isEnvConfigEnabled } from './utils';

type CONFIG = {
  deviceId?: string | null;
  ANALYTICS_ENABLE: boolean;
  ANALYTICS_TOKEN: string;
  ANALYTICS_API_HOST: string;
  ANALYTICS_PERSISTENCE: string;
  ANALYTICS_DEBUG: string;
};

type MixpanelConfigWithDisabledGeolocation = Partial<Config> & {
  api_extra_query_params: { ip: 0 };
};

type EventCategory = 'KO' | 'UX' | 'TECH';

type WindowMPValues = {
  initMixPanel?: boolean;
} & Window;

type EventType = 'error' | 'screen_view' | 'tap' | undefined;

export interface EventProperties {
  [key: string]: unknown;
  event_category?: EventCategory;
  event_type?: EventType;
}

/** To call in order to start the analytics service, otherwise no event will be sent */
export const initAnalytics = (
  shouldInitialize: boolean,
  {
    deviceId,
    ANALYTICS_API_HOST,
    ANALYTICS_DEBUG,
    ANALYTICS_ENABLE,
    ANALYTICS_PERSISTENCE,
    ANALYTICS_TOKEN,
  }: CONFIG,
): void => {
  if (!ANALYTICS_ENABLE || !shouldInitialize) {
    return;
  }

  if (!(window as WindowMPValues).initMixPanel) {
    const mixpanelConfig: MixpanelConfigWithDisabledGeolocation = {
      api_host: ANALYTICS_API_HOST,
      api_extra_query_params: { ip: 0 },
      cookie_domain: '.ioapp.it', // change this value with your dev domain
      cookie_expiration: 0,
      debug: isEnvConfigEnabled(ANALYTICS_DEBUG),
      // Prevent Mixpanel from enriching events with IP-derived geolocation.
      ip: false,
      persistence: ANALYTICS_PERSISTENCE as Persistence,
      secure_cookie: true, // change this value as false if you run in local .env
    };

    mixpanel.init(ANALYTICS_TOKEN, mixpanelConfig);

    (window as WindowMPValues).initMixPanel = true;
  }

  if (deviceId) {
    mixpanel.identify(deviceId);
  }
};

/**
 * To notify an event through the analytics tool:
 * @property event_name: the name of the event
 * @property properties: the additional payload sent with the event
 * @property callback: an action taken when the track has completed (If the action taken immediately after the track is an exit action from the application, it's better to use this callback to perform the exit, in order to give to mixPanel the time to send the event)
 */
export const trackEventBuilder =
  (ANALYTICS_ENABLE: boolean) =>
  (event_name: string, properties?: EventProperties, callback?: () => void): void => {
    if (ANALYTICS_ENABLE && (window as WindowMPValues).initMixPanel) {
      trackEventThroughAnalyticTool(event_name, properties, callback);
    } else {
      if (callback) {
        callback();
      }
    }
  };

const trackEventThroughAnalyticTool = (
  event_name: string,
  properties?: EventProperties,
  callback?: () => void,
): void => {
  let called = false;
  const wrappedCallback = callback
    ? () => {
        try {
          called = true;
          callback();
        } catch (reason) {
          console.error(
            `Something gone wrong while calling trackEvent ${event_name} callback`,
            reason,
          );
        }
      }
    : undefined;
  try {
    mixpanel.track(
      event_name,
      {
        ...properties,
      },
      wrappedCallback ? { send_immediately: true } : undefined,
      wrappedCallback,
    );
  } catch (reason) {
    console.error('Something gone wrong while sending data to mixpanel:', reason);

    if (wrappedCallback && !called) {
      wrappedCallback();
    }
  }
};
