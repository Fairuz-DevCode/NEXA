export interface AddCartItemRequest {
  product_id: number;
  product_variant_id?: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
