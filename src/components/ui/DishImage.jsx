import React, { useState } from 'react';
import { UtensilsCrossed, Soup, Fish, IceCreamCone, CupSoda, Salad, Flame, Leaf } from 'lucide-react';
import { imageUrl } from '../../services/api';

// Ảnh món; nếu chưa có ảnh hoặc tải lỗi thì hiển thị biểu tượng theo danh mục
const ICONS = {
  'Khai vị': Salad,
  'Lẩu': Soup,
  'Hải sản': Fish,
  'Tráng miệng': IceCreamCone,
  'Đồ uống': CupSoda,
  'Món nướng': Flame,
  'Món chay': Leaf
};

export const DishImage = ({ dish, className = '' }) => {
  const src = imageUrl(dish.image_url);
  const [failedSrc, setFailedSrc] = useState(null);
  if (src && failedSrc !== src) {
    return (
      <img
        className={`dish-img ${className}`}
        src={src}
        alt={dish.name}
        loading="lazy"
        onError={() => setFailedSrc(src)}
      />
    );
  }
  const I = ICONS[dish.category_name] || UtensilsCrossed;
  return <div className={`dish-img dish-img-ph ${className}`}><I size={34} strokeWidth={1.5} /></div>;
};
