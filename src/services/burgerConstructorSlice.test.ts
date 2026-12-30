import {
  addIngredient,
  clearConstructor,
  initialState,
  moveIngredient,
  removeIngredient,
  burgerConstructorSlice,
  selectConstructorItems,
} from './burgerConstructorSlice';

import type { RootState } from './store';
import type { TConstructorIngredient } from '@utils-types';

describe('редьюсер burgerConstructorSlice', () => {
  const bun: TConstructorIngredient = {
    _id: '643d69a5c3f7b9001cfa093c',
    id: 'bun-1',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: '',
    image_mobile: '',
    image_large: '',
  };

  const ingredient = (id: string, name: string): TConstructorIngredient => ({
    _id: `ingredient-${id}`,
    id,
    name,
    type: 'main',
    proteins: 42,
    fat: 14,
    carbohydrates: 24,
    calories: 424,
    price: 424,
    image: '',
    image_mobile: '',
    image_large: '',
  });

  test('при неизвестном экшене и undefined возвращает initialState', () => {
    const state = burgerConstructorSlice.reducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual(initialState);
  });

  test('addIngredient с булкой кладёт её в bun', () => {
    const state = burgerConstructorSlice.reducer(undefined, addIngredient(bun));

    expect(state.bun).toEqual(bun);
    expect(state.ingredients).toEqual([]);
  });

  test('addIngredient с булкой заменяет предыдущую булку', () => {
    const newBun = { ...bun, id: 'bun-2', name: 'Флюоресцентная булка R2-D3' };

    const state = burgerConstructorSlice.reducer(
      { bun, ingredients: [] },
      addIngredient(newBun)
    );

    expect(state.bun).toEqual(newBun);
  });

  test('addIngredient с начинкой добавляет её в конец списка', () => {
    const a = ingredient('a', 'Соус фирменный Space Sauce');
    const b = ingredient('b', 'Мясо бессмертных моллюсков');

    const withA = burgerConstructorSlice.reducer(undefined, addIngredient(a));
    const withB = burgerConstructorSlice.reducer(withA, addIngredient(b));

    expect(withB.ingredients).toEqual([a, b]);
    expect(withB.bun).toBeNull();
  });

  test('removeIngredient удаляет начинку по id', () => {
    const a = ingredient('a', 'Соус фирменный Space Sauce');
    const b = ingredient('b', 'Мясо бессмертных моллюсков');

    const state = burgerConstructorSlice.reducer(
      { bun: null, ingredients: [a, b] },
      removeIngredient(a.id)
    );

    expect(state.ingredients).toEqual([b]);
  });

  test('moveIngredient переставляет начинку с места на место', () => {
    const a = ingredient('a', 'Первая');
    const b = ingredient('b', 'Вторая');
    const c = ingredient('c', 'Третья');

    const state = burgerConstructorSlice.reducer(
      { bun: null, ingredients: [a, b, c] },
      moveIngredient({ from: 2, to: 0 })
    );

    expect(state.ingredients.map((item) => item.id)).toEqual(['c', 'a', 'b']);
  });

  test('clearConstructor очищает и булку, и начинки', () => {
    const state = burgerConstructorSlice.reducer(
      { bun, ingredients: [ingredient('a', 'Первая')] },
      clearConstructor()
    );

    expect(state.bun).toBeNull();
    expect(state.ingredients).toEqual([]);
  });
  test('селекторы возвращают значения состояния', () => {
    const constructorState = {
      bun,
      ingredients: [ingredient('a', 'Соус фирменный Space Sauce')],
    };
    const state = { burgerConstructor: constructorState } as unknown as RootState;

    expect(selectConstructorItems(state)).toEqual(constructorState);
  });
});
