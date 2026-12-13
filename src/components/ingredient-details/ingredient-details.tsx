import { Preloader, IngredientDetailsUI } from '@ui';
import { useParams } from 'react-router-dom';

import { selectIngredients } from '@services/ingredientsSlice';
import { useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams<{ id: string }>();
  const ingredients: TIngredient[] = useSelector(selectIngredients);
  const ingredientData = ingredients.find((item) => item._id === id);

  if (!ingredientData) {
    return <Preloader />;
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};

/*import { useSelector } from '@services/store';
import {
  selectIngredients,
  selectIsIngredientsLoading,
  selectIngredientsError,
} from '@services/ingredientsSlice';
import { Preloader } from '@ui';

const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams();
  const ingredients = useSelector(selectIngredients);
  const isLoading = useSelector(selectIsIngredientsLoading);
  const error = useSelector(selectIngredientsError);

  const ingredient = ingredients.find((item) => item._id === id);

  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return <p className='text text_type_main-medium'>Не удалось загрузить данные ингредиента</p>;
  }

  if (!ingredient) {
    return <p className='text text_type_main-medium'>Ингредиент не найден</p>;
  }

  return (
    // прежняя разметка с картинкой и КБЖУ
  );
};*/
