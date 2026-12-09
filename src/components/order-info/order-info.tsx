import { Preloader, OrderInfoUI } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { selectFeeds } from '@services/feedsSlice';
import { selectIngredients } from '@services/ingredientsSlice';
import {
  selectOrderDetails,
  clearOrderDetails,
  fetchOrderByNumber,
} from '@services/orderDetailsSlice';
import { useSelector, useDispatch } from '@services/store';
import { selectOrders } from '@services/userSlice';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();

  const ingredients: TIngredient[] = useSelector(selectIngredients);
  const feedOrders = useSelector(selectFeeds).orders;
  const userOrders = useSelector(selectOrders);
  const fetchedOrder = useSelector(selectOrderDetails);

  const orderData =
    feedOrders.find((o) => o.number === Number(number)) ??
    userOrders.find((o) => o.number === Number(number)) ??
    fetchedOrder;

  useEffect(() => {
    if (!orderData && number) {
      void dispatch(fetchOrderByNumber(Number(number)));
    }
  }, [orderData, number, dispatch]);

  useEffect(() => {
    void dispatch(clearOrderDetails());
  }, [number, dispatch]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
