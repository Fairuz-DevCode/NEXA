import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts } from '../../product/services/productApi';
import { TOP_PRODUCTS_LIMIT } from '../constants';

export const useLandingPage = () => {
  const navigate = useNavigate();
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loadingTop, setLoadingTop] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoadingTop(true);
    getProducts(1, TOP_PRODUCTS_LIMIT)
      .then((data: any) => {
        if (isMounted) {
          const list = data?.products || (Array.isArray(data) ? data : []);
          const withRatings = list.map((item: any, idx: number) => {
            const currentPrice = Number(item.price || 0);
            const anchorPrice = Math.round((currentPrice * 1.1) / 1000) * 1000;
            return {
              ...item,
              original_price: anchorPrice,
              discount: 10,
              rating: item.rating ?? (4.8 + (idx % 2 === 0 ? 0.1 : 0)).toFixed(1),
            };
          });
          setTopProducts(withRatings);
        }
      })
      .catch((err) => {
        console.error('Failed to load top products from DB:', err);
      })
      .finally(() => {
        if (isMounted) setLoadingTop(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    topProducts,
    loadingTop,
    navigate,
  };
};

export default useLandingPage;
