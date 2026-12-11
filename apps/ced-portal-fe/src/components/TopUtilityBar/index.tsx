import { HeaderAccount } from '@pagopa/mui-italia';
import { Settings, LogoutRounded } from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountRootLink } from './constants';
import { APP_ROUTES } from '../../app/routeConfig';
import { useAppSelector } from '../../hooks';
import { selectUser, selectUserType } from '../../core/auth/authSelectors';
import { useLogout } from '../../features/session/hooks';
import { AssistanceModal } from '../AssistanceModal';
import { LogoutModal } from '../LogoutModal';

export const TopUtilityBar = () => {
  const navigate = useNavigate();
  const user = useAppSelector(selectUser);
  const role = useAppSelector(selectUserType);
  const isAdmin = role === 'admin' || role === 'test_admin';
  const [isAssistanceOpen, setIsAssistanceOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const logout = useLogout(() => setIsLogoutOpen(false));

  return (
    <>
      <HeaderAccount
        enableDropdown
        rootLink={accountRootLink}
        loggedUser={{
          id: `${user?.first_name}-${user?.last_name}`,
          name: user?.first_name,
          surname: user?.last_name,
        }}
        onAssistanceClick={() => setIsAssistanceOpen(true)}
        onDocumentationClick={() => undefined}
        onLogout={() => undefined}
        userActions={[
          {
            id: 'profile',
            label: 'I tuoi dati',
            onClick: () => navigate(APP_ROUTES.USER_DATA),
            icon: <Settings fontSize="small" color="inherit" />,
          },
          {
            id: 'logout',
            label: 'Esci',
            onClick: () => setIsLogoutOpen(true),
            icon: <LogoutRounded fontSize="small" color="inherit" />,
          },
        ]}
      />
      <AssistanceModal
        open={isAssistanceOpen}
        isAdmin={isAdmin}
        onClose={() => setIsAssistanceOpen(false)}
      />
      <LogoutModal
        open={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        onConfirm={logout}
      />
    </>
  );
};
