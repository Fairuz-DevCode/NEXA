import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts } from '../../catalog/services/catalogApi';

export const useLandingPage = () => {
  const navigate = useNavigate();
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loadingTop, setLoadingTop] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoadingTop(true);
    getProducts(1, 5)
      .then((data: any) => {
        if (isMounted) {
          const list = data?.products || (Array.isArray(data) ? data : []);
          const withRatings = list.map((item: any, idx: number) => ({
            ...item,
            rating: item.rating ?? (4.8 + (idx % 2 === 0 ? 0.1 : 0)).toFixed(1),
          }));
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
