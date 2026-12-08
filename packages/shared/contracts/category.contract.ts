export interface CreateCategoryRequest {
  name: string;
  slug: string;
  parent_id?: number | null;
  parent_slug?: string;
}
