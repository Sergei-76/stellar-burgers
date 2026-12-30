import {
  fetchIngredients,
  initialState,
  ingredientsSlice,
  selectIngredients,
  selectIsIngredientsLoading,
  selectIngredientsError,
} from './ingredientsSlice';

import type { RootState } from './store';
import type { TIngredient } from '@utils-types';

describe('редьюсер ingredientsSlice', () => {
  const mockIngredients: TIngredient[] = [
    {
      _id: '643d69a5c3f7b9001cfa093c',
      name: 'Краторная булка N-200i',
      type: 'bun',
      proteins: 80,
      fat: 24,
      carbohydrates: 53,
      calories: 420,
      price: 1255,
      image: 'https://code.s3.yandex.net/react/code/bun-02.png',
      image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
      image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png',
    },
    {
      _id: '643d69a5c3f7b9001cfa0941',
      name: 'Биокотлета из марсианской Магмы',
      type: 'main',
      proteins: 420,
      fat: 142,
      carbohydrates: 242,
      calories: 4242,
      price: 424,
      image: 'https://code.s3.yandex.net/react/code/meat-01.png',
      image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
      image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png',
    },
  ];

  test('при неизвестном экшене и undefined возвращает initialState', () => {
    const state = ingredientsSlice.reducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual(initialState);
  });

  test('pending: устанавливает isLoading и сбрасывает ошибку', () => {
    const state = ingredientsSlice.reducer(
      {
        ingredients: mockIngredients,
        isLoading: false,
        error: { message: 'старая ошибка' },
      },
      fetchIngredients.pending('requestId')
    );

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.ingredients).toEqual(mockIngredients);
  });

  test('fulfilled: сохраняет ингредиенты и снимает isLoading', () => {
    const state = ingredientsSlice.reducer(
      { ingredients: [], isLoading: true, error: null },
      fetchIngredients.fulfilled(mockIngredients, 'requestId')
    );

    expect(state.isLoading).toBe(false);
    expect(state.ingredients).toEqual(mockIngredients);
    expect(state.error).toBeNull();
  });

  test('rejected: сохраняет ошибку и снимает isLoading', () => {
    const state = ingredientsSlice.reducer(
      { ingredients: [], isLoading: true, error: null },
      fetchIngredients.rejected(
        new Error('Не удалось загрузить ингредиенты'),
        'requestId'
      )
    );

    expect(state.isLoading).toBe(false);
    expect(state.error).not.toBeNull();
    expect(state.error?.message).toBe('Не удалось загрузить ингредиенты');
  });
  test('селекторы возвращают значения состояния', () => {
    const state = {
      ingredients: { ingredients: mockIngredients, isLoading: false, error: null },
    } as unknown as RootState;

    expect(selectIngredients(state)).toEqual(mockIngredients);
    expect(selectIsIngredientsLoading(state)).toBe(false);
    expect(selectIngredientsError(state)).toBeNull();
  });
});
