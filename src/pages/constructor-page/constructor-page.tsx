import { BurgerIngredients, BurgerConstructor } from '@components';
import { Preloader } from '@ui';

import {
  selectIngredients,
  selectIsIngredientsLoading,
  selectIngredientsError,
} from '@services/ingredientsSlice';
import { useSelector } from '@services/store';

import styles from './constructor-page.module.css';

export const ConstructorPage = (): React.JSX.Element => {
  const ingredients = useSelector(selectIngredients);
  const isLoading = useSelector(selectIsIngredientsLoading);
  const error = useSelector(selectIngredientsError);

  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return (
      <p data-testid="ingredients-error" className="text text_type_main-medium">
        Не удалось загрузить ингредиенты{error.message ? `: ${error.message}` : '.'}
      </p>
    );
  }

  if (!ingredients.length) {
    return (
      <p data-testid="no-ingredients" className="text text_type_main-medium">
        Нет ингредиентов
      </p>
    );
  }
  return (
    <main data-testid="constructor-page" className={styles.containerMain}>
      <h1 className={`${styles.title} text text_type_main-large mt-10 mb-5 pl-5`}>
        Соберите бургер
      </h1>
      <div className={`${styles.main} pl-5 pr-5`}>
        <BurgerIngredients />
        <BurgerConstructor />
      </div>
    </main>
  );
};
