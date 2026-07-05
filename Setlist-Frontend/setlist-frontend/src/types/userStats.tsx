
export type RatingData = {
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  total_rated: number;
};

export type UserStats = {
  backlog: number;
  liked: number;
  listened: number;
  lists: number;
  ratings: RatingData;
};