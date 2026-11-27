import React from 'react';
import { UtensilsCrossed, Soup, Fish, IceCreamCone, CupSoda, Salad } from 'lucide-react';
import { imageUrl } from '../../services/api';

// Ảnh món; nếu chưa có ảnh thì hiển thị biểu tượng theo danh mục
const ICONS = { 'Khai vị': Salad, 'Lẩu': Soup, 'Hải sản': Fish, 'Tráng miệng': IceCreamCone, 'Đồ uống': CupSoda };

export const DishImage = ({ dish, className = '' }) => {
  const src = imageUrl(dish.image_url);
  if (src) return <img className={`dish-img ${className}`} src={src} alt={dish.name} loading="lazy" />;
  const I = ICONS[dish.category_name] || UtensilsCrossed;
  return <div className={`dish-img dish-img-ph ${className}`}><I size={34} strokeWidth={1.5} /></div>;
};
