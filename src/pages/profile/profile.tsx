import { ProfileUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';

import { useDispatch, useSelector } from '@services/store';
import { selectUser, updateUser } from '@services/userSlice';

export const Profile = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const [formValue, setFormValue] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
  });

  useEffect(() => {
    setFormValue((prevState) => ({
      ...prevState,
      name: user?.name ?? '',
      email: user?.email ?? '',
    }));
  }, [user]);

  const isFormChanged =
    formValue.name !== user?.name ||
    formValue.email !== user?.email ||
    !!formValue.password;

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    const updatedUser: { name?: string; email?: string; password?: string } = {};

    if (formValue.name !== user?.name) updatedUser.name = formValue.name;
    if (formValue.email !== user?.email) updatedUser.email = formValue.email;
    if (formValue.password) updatedUser.password = formValue.password;

    if (Object.keys(updatedUser).length) {
      const submittedPassword = formValue.password;

      void dispatch(updateUser(updatedUser))
        .unwrap()
        .then(
          () => {
            setFormValue((current) =>
              current.password === submittedPassword
                ? { ...current, password: '' }
                : current
            );
          },
          () => undefined
        );
    }
  };

  const handleCancel = (e: SyntheticEvent): void => {
    e.preventDefault();
    setFormValue({
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: '',
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormValue((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <ProfileUI
      formValue={formValue}
      isFormChanged={isFormChanged}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
    />
  );
};
