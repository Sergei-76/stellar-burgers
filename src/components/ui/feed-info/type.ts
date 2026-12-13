import type { TFeedState } from '@utils-types';

export type FeedInfoUIProps = {
  feed: Omit<TFeedState, 'lastWsMessageAt' | 'fetchStartedAt'>;
  readyOrders: number[];
  pendingOrders: number[];
};

export type HalfColumnProps = {
  orders: number[];
  title: string;
  textColor?: string;
};

export type TColumnProps = {
  title: string;
  content: number;
};
