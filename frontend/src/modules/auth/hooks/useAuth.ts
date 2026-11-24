import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom Hook untuk mengakses data & fungsi AuthContext secara global
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};

export default useAuth;
