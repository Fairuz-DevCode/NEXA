import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import featureRunning from '../../../assets/img/feature-running.webp';
import featureLifestyle from '../../../assets/img/feature-lifestyle.webp';
import featureTraining from '../../../assets/img/feature-training.webp';
import featureBasket from '../../../assets/img/feature-basket.webp';

const FEATURED = [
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

export const FeatureGrid: React.FC = () => {
  const navigate = useNavigate();

  const handleCardClick = (collection: string) => {
    navigate(`/product?collection=${encodeURIComponent(collection)}`);
  };

  return (
    <div className="w-full xl:my-20">
      {/* Single Row 1 Baris Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 xl:gap-10 ">
        {FEATURED.map((item) => (
          <div
            key={item.id}
            onClick={() => handleCardClick(item.collection)}
            className="group relative rounded-3xl overflow-hidden h-72 sm:h-84 lg:h-135 cursor-pointer shadow-md hover:shadow-xl transition-all duration-500 border border-gray-100/80"
          >
            {/* Background Image with Zoom on Hover */}
            <img
              src={item.image}
              alt={item.title}
              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ${item.position || 'object-center'}`}
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex flex-col justify-end p-4 sm:p-5">
              <span className="text-[10px] font-extrabold uppercase font-label tracking-wider text-blue-400 mb-0.5">
                COLLECTION
              </span>
              <h3 className="font-extrabold text-white text-base md:text-xl leading-tight font-headline">
                {item.title}
              </h3>
              <p className="text-xs text-gray-300 font-label mt-0.5">{item.subtitle}</p>

              {/* Call to Action Button inside each Card */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardClick(item.collection);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white text-gray-900 group-hover:text-blue-600 hover:text-blue-600 font-extrabold text-[11px] sm:text-xs shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95"
                >
                  <span>{item.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureGrid;
