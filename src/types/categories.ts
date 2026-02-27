/** Category item from categories list */
export interface Category {
  id: string;
  type?: string;
  attributes?: {
    name?: string;
  };
}

export interface CategoriesListResponse {
  data: Category[];
}

export interface GetPoolsByCategoryOptions {
  page?: number;
  include?: string;
  include_gt_community_data?: boolean;
}
