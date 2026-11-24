import featureRunning from '../../../assets/img/feature-running.webp';
import featureLifestyle from '../../../assets/img/feature-lifestyle.webp';
import featureTraining from '../../../assets/img/feature-training.webp';
import featureBasket from '../../../assets/img/feature-basket.webp';

export interface FeaturedItem {
  id: number;
  title: string;
  subtitle: string;
  collection: string;
  buttonText: string;
  image: string;
  position?: string;
}

export const FEATURED: FeaturedItem[] = [
  {
    id: 1,
    title: 'Running',
    subtitle: 'Built for speed',
    collection: 'running',
    buttonText: 'Shop Running',
    image: featureRunning,
  },
  {
    id: 2,
    title: 'Lifestyle',
    subtitle: 'Made for everyday',
    collection: 'lifestyle',
    buttonText: 'Shop Lifestyle',
    image: featureLifestyle,
    position: 'object-[50%_35%]',
  },
  {
    id: 3,
    title: 'Training',
    subtitle: 'Push your limits',
    collection: 'training',
    buttonText: 'Shop Training',
    image: featureTraining,
    position: 'object-center',
  },
  {
    id: 4,
    title: 'Basketball',
    subtitle: 'Own the game',
    collection: 'basketball',
    buttonText: 'Shop Basketball',
    image: featureBasket,
    position: 'object-center',
  },
];
