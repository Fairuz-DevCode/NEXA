import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getCart, addCartItem, updateCartItem, removeCartItem } from '../services/cartApi';
import { getProductById } from '../../catalog/services/catalogApi';
import { useAuth } from '../../auth';
import { CartData, CartItem } from '../../../types';

export interface ProductMeta {
  name?: string;
  img_url?: string;
  price?: number;
  size?: string;
}

interface CartContextType {
  cartData: CartData;
  cartLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (
    product_id: number | string,
    product_variant_id?: number | string,
    quantity?: number,
    meta?: ProductMeta
  ) => Promise<void>;
  updateQuantity: (itemId: number | string, quantity: number) => Promise<void>;
  removeItem: (itemId: number | string) => Promise<void>;
  clearCart: () => void;
  getCartCount: () => number;
}

const GUEST_CART_KEY = 'nexa_guest_cart';

const loadGuestCart = (): CartData => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return { items: [], total_price: 0 };
    const parsed = JSON.parse(raw);
    let items = Array.isArray(parsed.items) ? parsed.items : [];
    items = items.map((it: any) => {
      let img = it.product_img_url || '';
      if (img.includes('/uploads/products/')) {
        const parts = img.split('/uploads/products/');
        const filename = parts[parts.length - 1]?.split('?')[0];
        img = `/img/products/${filename}`;
      }
      return {
        ...it,
        product_img_url: img,
      };
    });
    const total_price = items.reduce((acc: number, item: any) => acc + (Number(item.subtotal) || (Number(item.price || 0) * Number(item.quantity || 1))), 0);
    return { items, total_price };
  } catch {
    return { items: [], total_price: 0 };
  }
};

const saveGuestCart = (cart: CartData) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error('Failed to save guest cart to localStorage:', err);
  }
};

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [cartData, setCartData] = useState<CartData>(() => loadGuestCart());
  const [cartLoading, setCartLoading] = useState<boolean>(false);

  const fetchCart = useCallback(async () => {
    if (!currentUser) {
      setCartData(loadGuestCart());
      return;
    }

    try {
      setCartLoading(true);

      // Sinkronisasi item dari guest cart ke akun user jika ada
      const guestCart = loadGuestCart();
      if (guestCart.items.length > 0) {
        for (const item of guestCart.items) {
          try {
            await addCartItem({
              product_id: Number(item.product_id),
              product_variant_id: (item as any).product_variant_id,
              quantity: item.quantity,
            });
          } catch {
            // Abaikan kesalahan per item (misal stok habis) agar proses sync tetap lanjut
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const data = await getCart();
      if (data?.items && data.items.length > 0) {
        // Enriched item jika backend (misal Docker container lama) belum mengembalikan product_img_url
        const enrichedItems = await Promise.all(
          data.items.map(async (it: any) => {
            if (!it.product_img_url && !it.img_url) {
              try {
                const detail = await getProductById(it.product_id);
                const resolvedImg = detail?.img_url || detail?.image_url || detail?.image;
                return {
                  ...it,
                  product_img_url: resolvedImg,
                };
              } catch {
                return it;
              }
            }
            return it;
          })
        );
        setCartData({ ...data, items: enrichedItems });
      } else {
        setCartData(data || { items: [], total_price: 0 });
      }
    } catch {
      setCartData({ items: [], total_price: 0 });
    } finally {
      setCartLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(
    async (
      product_id: number | string,
      product_variant_id?: number | string,
      quantity = 1,
      meta?: ProductMeta
    ) => {
      if (currentUser) {
        await addCartItem({ product_id, product_variant_id, quantity });
        await fetchCart();
      } else {
        // Mode Guest (Tersimpan di LocalStorage)
        const currentGuest = loadGuestCart();
        const numProdId = Number(product_id);
        const numVarId = product_variant_id !== undefined ? Number(product_variant_id) : undefined;
        const itemPrice = Number(meta?.price || 0);

        const existingIndex = currentGuest.items.findIndex(
          (item: any) =>
            Number(item.product_id) === numProdId &&
            (numVarId === undefined || Number(item.product_variant_id) === numVarId)
        );

        if (existingIndex > -1) {
          const item = currentGuest.items[existingIndex] as any;
          item.quantity += quantity;
          item.subtotal = item.quantity * (Number(item.price) || itemPrice);
        } else {
          currentGuest.items.push({
            id: `guest-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            product_id: numProdId,
            product_name: meta?.name || 'Produk',
            product_img_url: meta?.img_url || '',
            product_variant_id: numVarId,
            size: meta?.size || 'Standard',
            price: itemPrice,
            quantity,
            subtotal: itemPrice * quantity,
          } as any);
        }

        currentGuest.total_price = currentGuest.items.reduce(
          (acc, item: any) => acc + (Number(item.subtotal) || (Number(item.price || 0) * Number(item.quantity || 1))),
          0
        );

        saveGuestCart(currentGuest);
        setCartData({ ...currentGuest });
      }
    },
    [currentUser, fetchCart]
  );

  const updateQuantity = useCallback(
    async (itemId: number | string, quantity: number) => {
      if (currentUser) {
        await updateCartItem(itemId, quantity);
        await fetchCart();
      } else {
        const currentGuest = loadGuestCart();
        const item = currentGuest.items.find((i: any) => i.id === itemId) as any;
        if (item) {
          item.quantity = Math.max(1, quantity);
          item.subtotal = item.quantity * Number(item.price || 0);
          currentGuest.total_price = currentGuest.items.reduce(
            (acc, it: any) => acc + Number(it.subtotal || 0),
            0
          );
          saveGuestCart(currentGuest);
          setCartData({ ...currentGuest });
        }
      }
    },
    [currentUser, fetchCart]
  );

  const removeItem = useCallback(
    async (itemId: number | string) => {
      if (currentUser) {
        await removeCartItem(itemId);
        await fetchCart();
      } else {
        const currentGuest = loadGuestCart();
        currentGuest.items = currentGuest.items.filter((i: any) => i.id !== itemId);
        currentGuest.total_price = currentGuest.items.reduce(
          (acc, it: any) => acc + Number(it.subtotal || 0),
          0
        );
        saveGuestCart(currentGuest);
        setCartData({ ...currentGuest });
      }
    },
    [currentUser, fetchCart]
  );

  const clearCart = useCallback(() => {
    localStorage.removeItem(GUEST_CART_KEY);
    setCartData({ items: [], total_price: 0 });
  }, []);

  const getCartCount = () =>
    cartData.items?.reduce((total, item) => total + (Number(item.quantity) || 1), 0) ?? 0;

  return (
    <CartContext.Provider
      value={{
        cartData,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }
  return context;
};
