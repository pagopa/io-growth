import { Box, CircularProgress, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { focusBorderRadius, focusOffset, focusWidth } from '@pagopa/mui-italia';
import type { MouseEvent } from 'react';
import { useOneTrustNotice } from './useOneTrustNotice';

export { ONETRUST_NOTICE_IDS } from './constants';

type OneTrustNoticeProps = {
  noticeId: string;
};

const noticeSx: SxProps<Theme> = (theme) => {
  const focusVisible = {
    '&:focus-visible': {
      outline: `${focusWidth} solid`,
      outlineOffset: focusOffset,
      borderRadius: focusBorderRadius,
    },
  };

  return {
    '& .otnotice, & .otnotice *:not(.otnotice-icon)': {
      fontFamily: `${theme.typography.fontFamily} !important`,
    },
    '& .otnotice-content': {
      marginTop: `${theme.spacing(5)} !important`,
    },
    '& .otnotice .otnotice-section:first-of-type .otnotice-section-content h2':
      {
        typography: 'h4',
        marginBottom: theme.spacing(2),
      },
    '& .otnotice .otnotice-section > .otnotice-section-header': {
      typography: 'h6',
    },
    // Notice content is pasted from Word with inline styles on the heading spans.
    '& .otnotice h2 *': {
      fontSize: 'inherit !important',
      fontWeight: 'inherit !important',
      lineHeight: 'inherit !important',
      color: 'inherit !important',
    },
    '& .otnotice .otnotice-section-content': {
      color: theme.palette.text.primary,
    },
    '& .otnotice .otnotice-section-content p, & .otnotice .otnotice-section-content li':
      {
        typography: 'body1',
      },
    '& .otnotice .otnotice-section-content a': {
      color: theme.palette.primary.main,
      textDecoration: 'underline',
      textDecorationColor: alpha(theme.palette.primary.main, 0.4),
      overflowWrap: 'anywhere',
      '&:hover': {
        textDecorationColor: 'inherit',
      },
      ...focusVisible,
    },
    '& .otnotice .otnotice-menu, & .otnotice .otnotice-menu-mobile': {
      backgroundColor: theme.palette.background.default,
      borderColor: theme.palette.divider,
    },
    '& .otnotice .otnotice-menu': {
      boxShadow: theme.shadows[4],
    },
    '& .otnotice .otnotice-menu > .otnotice-menu-section a, & .otnotice .otnotice-menu-mobile .otnotice-menu-mobile-container a':
      {
        typography: 'caption-semibold',
        color: `${theme.palette.text.primary} !important`,
        ...focusVisible,
      },
    '& .otnotice .otnotice-menu-mobile .otnotice-menu-selected-container': {
      color: theme.palette.text.primary,
    },
    '& .otnotice-menu-section:hover': {
      backgroundColor: theme.palette.action.hover,
    },
    '& .otnotice .ot-privacy-notice-language-dropdown-container .ot-digital-policy-language-dropdown-wrapper':
      {
        borderColor: theme.palette.text.secondary,
        borderRadius: 1,
        boxShadow: 'none',
      },
    '& .otnotice .ot-privacy-notice-language-dropdown-container .ot-digital-policy-language-selected':
      {
        typography: 'body2',
        padding: theme.spacing(1, 1.5),
        ...focusVisible,
        '&::after': {
          borderColor: theme.palette.text.secondary,
        },
      },
    // 767/768px mirrors the breakpoint of OneTrust's left-aligned menu layout.
    // The container already provides the horizontal padding on mobile.
    '@media (max-width: 767px)': {
      '& .otnotice .otnotice-content': {
        paddingLeft: 0,
        paddingRight: 0,
      },
      '& .otnotice .otnotice-sections': {
        marginLeft: 0,
        marginRight: 0,
      },
      '& .otnotice .otnotice-section > .otnotice-section-header, & .otnotice .otnotice-section > .otnotice-section-content':
        {
          marginLeft: 0,
          marginRight: 0,
        },
    },
    // OneTrust's menu is position: fixed and overlaps the footer: a sticky grid
    // column keeps it inside the notice.
    '@media (min-width: 768px)': {
      '& .otnotice-content': {
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr)',
        alignItems: 'start',
      },
      '& .otnotice-menu': {
        position: 'sticky',
        top: theme.spacing(3),
        maxHeight: `calc(100dvh - ${theme.spacing(6)})`,
      },
      '& .otnotice-sections': {
        marginLeft: theme.spacing(5),
      },
      '& .otnotice-version': {
        gridColumn: '1 / -1',
      },
    },
  };
};

// Keeps the URL free of #otnotice-section-… and avoids one history entry per
// menu click; focus moves to the section as with a native anchor.
const handleSectionLinkClick = (event: MouseEvent<HTMLElement>) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const link = event.target.closest<HTMLAnchorElement>(
    'a[href^="#otnotice-section-"]',
  );
  const section = link && document.getElementById(link.hash.slice(1));
  if (!section) {
    return;
  }
  event.preventDefault();
  section.scrollIntoView();
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
};

export const OneTrustNotice = ({ noticeId }: OneTrustNoticeProps) => {
  const status = useOneTrustNotice(noticeId);

  return (
    <Box sx={noticeSx} onClick={handleSectionLinkClick}>
      {status === 'loading' && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress size={28} aria-label="Caricamento del documento" />
        </Box>
      )}
      {status === 'error' && (
        <Typography variant="body1" role="alert" py={4}>
          Non è stato possibile caricare il documento. Riprova più tardi.
        </Typography>
      )}
      <div id={`otnotice-${noticeId}`} className="otnotice" />
    </Box>
  );
};
