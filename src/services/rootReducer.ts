import { combineReducers } from '@reduxjs/toolkit';

import burgerConstructorReducer from './burgerConstructorSlice';
import feedsReducer from './feedsSlice';
import ingredientsReducer from './ingredientsSlice';
import orderDetailsReducer from './orderDetailsSlice';
import orderReducer from './orderSlice';
import userReducer from './userSlice';

export const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  user: userReducer,
  burgerConstructor: burgerConstructorReducer,
  order: orderReducer,
  feeds: feedsReducer,
  orderDetails: orderDetailsReducer,
});
