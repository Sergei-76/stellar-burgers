import { Preloader } from '@ui';
import { Navigate, useLocation } from 'react-router-dom';

import { useSelector } from '@services/store';
import { selectIsAuthChecked, selectUser } from '@services/userSlice';

import type { ReactElement } from 'react';
import type { Location } from 'react-router-dom';

type TProtectedRouteProps = {
  onlyUnAuth?: boolean;
  children: ReactElement;
};

type TAuthLocationState = { from?: Location };

export const ProtectedRoute = ({
  onlyUnAuth,
  children,
}: TProtectedRouteProps): React.JSX.Element => {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const user = useSelector(selectUser);
  const location = useLocation();

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyUnAuth && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onlyUnAuth && user) {
    const from = (location.state as TAuthLocationState | null)?.from;

    return <Navigate to={from ?? '/'} replace />;
  }

  return children;
};
