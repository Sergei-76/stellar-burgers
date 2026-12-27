import { createSlice } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { TConstructorIngredient, TConstructorState } from '@utils-types';

type TBurgerConstructorState = {
  bun: TConstructorIngredient | null;
  ingredients: TConstructorIngredient[];
};

type TMoveIngredient = { from: number; to: number };

export const initialState: TBurgerConstructorState = {
  bun: null,
  ingredients: [],
};

export const burgerConstructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addIngredient: (state, action: PayloadAction<TConstructorIngredient>) => {
      const item = action.payload;
      if (item.type === 'bun') {
        state.bun = item;
      } else {
        state.ingredients.push(item);
      }
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter((item) => item.id !== action.payload);
    },
    moveIngredient: (state, action: PayloadAction<TMoveIngredient>) => {
      const { from, to } = action.payload;
      const updated = [...state.ingredients];
      updated.splice(to, 0, updated.splice(from, 1)[0]);
      state.ingredients = updated;
    },
    clearConstructor: (state) => {
      state.bun = null;
      state.ingredients = [];
    },
  },
});

export const { addIngredient, removeIngredient, moveIngredient, clearConstructor } =
  burgerConstructorSlice.actions;

export const selectConstructorItems = (state: RootState): TConstructorState =>
  state.burgerConstructor;

export default burgerConstructorSlice.reducer;
