import { RegisterUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch } from '@services/store';
import { registerUser } from '@services/userSlice';

export const Register = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    const doRegister = async (): Promise<void> => {
      try {
        await dispatch(registerUser({ name: userName, email, password })).unwrap();
        const from = (location.state as { from?: { pathname: string } })?.from;
        void navigate(from?.pathname ?? '/', { replace: true });
      } catch (err) {
        setErrorText(
          err instanceof Error
            ? err.message
            : 'Не удалось зарегистрироваться. Попробуйте ещё раз'
        );
      }
    };

    void doRegister();
  };

  return (
    <RegisterUI
      errorText={errorText}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={handleSubmit}
    />
  );
};
