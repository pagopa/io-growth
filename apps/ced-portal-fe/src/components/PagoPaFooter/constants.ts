import { APP_ROUTES } from '../../app/routeConfig';

export const footerCompanyLink = {
  href: 'https://www.pagopa.it/',
  ariaLabel: 'Vai al sito di PagoPA',
};

export const footerPostLoginLinks = [
  {
    label: 'Informativa Privacy',
    href: APP_ROUTES.PRIVACY_POLICY,
    ariaLabel: 'Apri Informativa Privacy (si apre in una nuova scheda)',
    linkType: 'internal' as const,
    onClick: () =>
      window.open(APP_ROUTES.PRIVACY_POLICY, '_blank', 'noopener,noreferrer'),
  },
  {
    label: 'Diritto alla protezione dei dati personali',
    href: '#',
    ariaLabel: 'Apri Diritto alla protezione dei dati personali',
    linkType: 'internal' as const,
  },
  {
    label: 'Termini e Condizioni',
    href: APP_ROUTES.TERMS_OF_SERVICE,
    ariaLabel: 'Apri Termini e Condizioni (si apre in una nuova scheda)',
    linkType: 'internal' as const,
    onClick: () =>
      window.open(APP_ROUTES.TERMS_OF_SERVICE, '_blank', 'noopener,noreferrer'),
  },
  {
    label: 'Accessibilita',
    href: '#',
    ariaLabel: 'Apri Accessibilita',
    linkType: 'internal' as const,
  },
];

export const languages = {
  it: {
    it: 'Italiano',
    en: 'Italian',
  },
  en: {
    it: 'Inglese',
    en: 'English',
  },
};
