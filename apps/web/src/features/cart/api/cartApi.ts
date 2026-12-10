import API from "@/lib/api";
import { getProductById } from "@/features/product";
import type {
  AddCartItemRequest,
  UpdateCartItemRequest,
} from "@shared/contracts/cart.contract";

export const getCart = async () => {
  const res = await API.get("/cart");
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const addCartItem = async ({
  product_id,
  product_variant_id,
  quantity,
}: {
  product_id: number | string;
  product_variant_id?: number | string;
  quantity: number;
}) => {
  let resolvedVariantId =
    product_variant_id !== undefined && product_variant_id !== null && product_variant_id !== ''
      ? Number(product_variant_id)
      : undefined;

  // Auto-resolve variant ID jika belum ada (misal quick add tanpa pilih ukuran)
  if (!resolvedVariantId) {
    try {
      const detail = await getProductById(product_id);
      const vars = detail?.variants || detail?.product_variants || [];
      if (vars.length > 0 && vars[0]?.id) {
        resolvedVariantId = Number(vars[0].id);
      }
    } catch {
      // Abaikan jika gagal
    }
  }

  const payload: AddCartItemRequest = {
    product_id: Number(product_id),
    quantity: Number(quantity) || 1,
  };

  if (resolvedVariantId) {
    payload.product_variant_id = resolvedVariantId;
  }

  const res = await API.post("/cart", payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const updateCartItem = async (itemId: number | string, quantity: number) => {
  const payload: UpdateCartItemRequest = { quantity };
  const res = await API.patch(`/cart/${itemId}`, payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const removeCartItem = async (itemId: number | string) => {
  await API.delete(`/cart/${itemId}`);
};
