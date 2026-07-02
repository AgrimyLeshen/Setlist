export type MarkerData = {
  total: number;
  user_status: boolean;
};

export type RatingData = {
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  total: number;
  user_status: number;
};

export type EntryInteraction = {
  backlog: MarkerData;
  likes: MarkerData;
  listened: MarkerData;
  ratings: RatingData;
};