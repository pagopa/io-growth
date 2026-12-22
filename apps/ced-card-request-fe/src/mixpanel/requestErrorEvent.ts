type RequestErrorScreenEvent = {
  eventName:
    | 'CED_REQUEST_PHOTO_MULTIERROR'
    | 'CED_REQUEST_PHOTO_ERROR'
    | 'CED_REQUEST_ADDRESS_ERROR'
    | 'CED_REQUEST_ADDRESS_MULTIERROR'
    | 'CED_REQUEST_RESIDENTIAL_ADDRESS_ERROR'
    | 'CED_REQUEST_ADDRESS_SAVING_ERROR'
    | 'CED_REQUEST_PHOTO_SAVING_ERROR'
    | 'CED_REQUEST_INPS_ALREADY_OPEN'
    | 'CED_REQUEST_CARD_ALREADY_ISSUED'
    | 'CED_REQUEST_ON_EVALUATION'
    | 'CED_REQUEST_NOT_AVAILABLE'
    | 'CED_REQUEST_PERSON_DECEASED';
  reason: string;
};

const isPhotoErrorCode = (code: number) => code >= 904 && code <= 911;
export const isAddressErrorCode = (code: number) =>
  (code >= 200 && code <= 209) || code === 310;
const isResidentialAddressErrorCode = (code: number) =>
  code >= 212 && code <= 214;

export const getRequestErrorScreenEvent = (
  errorCodes: Array<string | number>,
): RequestErrorScreenEvent | undefined => {
  const codes = errorCodes.map(Number);
  if (!codes.length || !codes.every(Number.isSafeInteger)) return undefined;

  const uniqueCodes = [...new Set(codes)];
  const withReason = (
    eventName: RequestErrorScreenEvent['eventName'],
  ): RequestErrorScreenEvent => ({ eventName, reason: codes.join(',') });

  if (uniqueCodes.length === 1 && uniqueCodes[0] === 107) {
    return withReason('CED_REQUEST_PERSON_DECEASED');
  }

  if (uniqueCodes.length === 1 && uniqueCodes[0] === 500) {
    return withReason('CED_REQUEST_NOT_AVAILABLE');
  }

  if (uniqueCodes.length === 1 && uniqueCodes[0] === 700) {
    return withReason('CED_REQUEST_CARD_ALREADY_ISSUED');
  }

  if (uniqueCodes.length === 1 && uniqueCodes[0] === 701) {
    return withReason('CED_REQUEST_ON_EVALUATION');
  }

  if (uniqueCodes.length === 1 && uniqueCodes[0] === 702) {
    return withReason('CED_REQUEST_INPS_ALREADY_OPEN');
  }

  if (uniqueCodes.every(isResidentialAddressErrorCode)) {
    return withReason('CED_REQUEST_RESIDENTIAL_ADDRESS_ERROR');
  }

  if (uniqueCodes.length > 1 && uniqueCodes.every(isPhotoErrorCode)) {
    return withReason('CED_REQUEST_PHOTO_MULTIERROR');
  }

  if (uniqueCodes.length === 1 && uniqueCodes.every(isPhotoErrorCode)) {
    return withReason('CED_REQUEST_PHOTO_ERROR');
  }

  if (uniqueCodes.every(isAddressErrorCode)) {
    return uniqueCodes.length > 1
      ? withReason('CED_REQUEST_ADDRESS_MULTIERROR')
      : withReason('CED_REQUEST_ADDRESS_ERROR');
  }

  return undefined;
};
