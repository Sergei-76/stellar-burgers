import { LoginUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch } from '@services/store';
import { loginUser } from '@services/userSlice';

export const Login = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    const doLogin = async (): Promise<void> => {
      try {
        await dispatch(loginUser({ email, password })).unwrap();
        const from = (location.state as { from?: { pathname: string } })?.from;
        void navigate(from?.pathname ?? '/', { replace: true });
      } catch (err) {
        setErrorText(
          err instanceof Error ? err.message : 'Не удалось войти. Попробуйте ещё раз'
        );
      }
    };

    void doLogin();
  };

  return (
    <LoginUI
      errorText={errorText}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
