import { Preloader, IngredientDetailsUI } from '@ui';
import { clsx } from 'clsx';
import { useParams } from 'react-router-dom';

import {
  selectIngredients,
  selectIsIngredientsLoading,
  selectIngredientsError,
} from '@services/ingredientsSlice';
import { useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams<{ id: string }>();
  const ingredients: TIngredient[] = useSelector(selectIngredients);
  const isLoading = useSelector(selectIsIngredientsLoading);
  const error = useSelector(selectIngredientsError);
  const ingredientData = ingredients.find((item) => item._id === id);

  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return (
      <p className={clsx('text text_type_main-medium')}>
        Не удалось загрузить данные ингредиента
      </p>
    );
  }

  if (!ingredientData) {
    return <p className={clsx('text text_type_main-medium')}>Ингредиент не найден</p>;
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
