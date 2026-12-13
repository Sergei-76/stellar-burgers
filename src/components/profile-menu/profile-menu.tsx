import { ProfileMenuUI } from '@ui';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch } from '@services/store';
import { logoutUser, wsUserDisconnect } from '@services/userSlice';

export const ProfileMenu = (): React.JSX.Element => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = (): void => {
    const doLogout = async (): Promise<void> => {
      try {
        await dispatch(logoutUser()).unwrap();
        dispatch(wsUserDisconnect());
        void navigate('/login');
      } catch {
        setLogoutError('Не удалось выйти. Попробуйте ещё раз');
      }
    };

    void doLogout();
  };

  return (
    <ProfileMenuUI
      handleLogout={handleLogout}
      pathname={pathname}
      logoutError={logoutError}
    />
  );
};
