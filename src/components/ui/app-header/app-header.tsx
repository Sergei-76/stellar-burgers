import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import { clsx } from 'clsx';
import { NavLink, useLocation } from 'react-router-dom';

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

const linkClass = (active: boolean): string =>
  clsx(styles.link, active && styles.link_active);

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => {
  const { pathname } = useLocation();

  const isConstructor = pathname === '/' || pathname.startsWith('/ingredients');
  const isFeed = pathname.startsWith('/feed');
  const isProfile = pathname.startsWith('/profile');

  return (
    <header className={styles.header}>
      <nav className={`${styles.menu} p-4`}>
        <div className={styles.menu_part_left}>
          <NavLink to="/" className={linkClass(isConstructor)}>
            <BurgerIcon type={isConstructor ? 'primary' : 'secondary'} />
            <p
              className={`text text_type_main-default ml-2 mr-10 ${
                isConstructor ? '' : 'text_color_inactive'
              }`}
            >
              Конструктор
            </p>
          </NavLink>
          <NavLink to="/feed" className={linkClass(isFeed)}>
            <ListIcon type={isFeed ? 'primary' : 'secondary'} />
            <p
              className={`text text_type_main-default ml-2 ${
                isFeed ? '' : 'text_color_inactive'
              }`}
            >
              Лента заказов
            </p>
          </NavLink>
        </div>
        <div className={styles.logo}>
          <Logo className="" />
        </div>
        <div className={styles.link_position_last}>
          <NavLink to="/profile" className={linkClass(isProfile)}>
            <ProfileIcon type={isProfile ? 'primary' : 'secondary'} />
            <p
              className={`text text_type_main-default ml-2 ${
                isProfile ? '' : 'text_color_inactive'
              }`}
            >
              {userName ?? 'Личный кабинет'}
            </p>
          </NavLink>
        </div>
      </nav>
    </header>
  );
};
