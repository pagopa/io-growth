import { CED_INFORMATION_URL, ELIGIBILITY_HELP_URL } from '../externalLinks';

export const getRequestInfoLinkTapped = (label: string, href: string) => {
  if (href === ELIGIBILITY_HELP_URL) return 'cac';
  if (href === CED_INFORMATION_URL) return 'gov';
  if (label === 'Termini e condizioni') return 'tos';

  return undefined;
};
