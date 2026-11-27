import React, { useEffect, useState } from 'react';
import { Search, RotateCcw, CalendarPlus } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { formatVND } from '../utils/formatters';
import { PageHeader, Spinner, Empty, Badge } from '../components/ui/UI';
import { DishImage } from '../components/ui/DishImage';

// Tra cứu thực đơn theo danh mục, tên món và khoảng giá
export const MenuView = () => {
  const { currentUser, setTab, toast } = useApp();
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category_id: '', q: '', min_price: '', max_price: '' });
  const [applied, setApplied] = useState(filters);
  const [error, setError] = useState('');

  useEffect(() => { api.getCategories().then(setCategories).catch((e) => toast(e.message, 'error')); }, [toast]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.getDishes(applied)
      .then((d) => alive && setDishes(d))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [applied]);

  const submit = (e) => {
    e.preventDefault();
    const { min_price, max_price } = filters;
    if ((min_price !== '' && Number(min_price) < 0) || (max_price !== '' && Number(max_price) < 0)) {
      return setError('Giá phải là số không âm');
    }
    if (min_price !== '' && max_price !== '' && Number(min_price) > Number(max_price)) {
      return setError('Giá tối thiểu không được lớn hơn giá tối đa');
    }
    setError('');
    setApplied({ ...filters });
  };
  const reset = () => { const f = { category_id: '', q: '', min_price: '', max_price: '' }; setFilters(f); setApplied(f); setError(''); };
  const pickCategory = (id) => { const f = { ...filters, category_id: id }; setFilters(f); setApplied(f); };
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  // Nhóm món theo danh mục
  const groups = categories
    .map((c) => ({ ...c, items: dishes.filter((d) => d.category_id === c.id) }))
    .filter((g) => g.items.length);

  return (
    <div>
      <PageHeader title="Thực đơn" subtitle="Tra cứu món theo danh mục, tên món và khoảng giá"
        actions={<button className="btn btn-primary" onClick={() => setTab(currentUser ? 'booking' : 'auth')}><CalendarPlus size={16} /> Đặt bàn ngay</button>} />

      <div className="chips">
        <button className={`chip ${!applied.category_id ? 'active' : ''}`} onClick={() => pickCategory('')}>Tất cả</button>
        {categories.map((c) => (
          <button key={c.id} className={`chip ${String(applied.category_id) === String(c.id) ? 'active' : ''}`} onClick={() => pickCategory(c.id)}>
            {c.name}
          </button>
        ))}
      </div>

      <form className="filter-bar card" onSubmit={submit}>
        <div className="input-icon grow">
          <Search size={16} />
          <input placeholder="Tìm theo tên món..." value={filters.q} onChange={set('q')} />
        </div>
        <input type="number" min="0" step="1000" placeholder="Giá từ (đ)" value={filters.min_price} onChange={set('min_price')} />
        <input type="number" min="0" step="1000" placeholder="đến (đ)" value={filters.max_price} onChange={set('max_price')} />
        <button className="btn btn-primary">Tìm</button>
        <button type="button" className="btn btn-ghost" onClick={reset} title="Xoá bộ lọc"><RotateCcw size={16} /></button>
      </form>
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? <Spinner /> : !dishes.length ? (
        <Empty title="Không tìm thấy món phù hợp" text="Thử đổi từ khoá hoặc khoảng giá." />
      ) : groups.map((g) => (
        <section key={g.id} className="menu-section">
          <h2 className="section-title">{g.name} <small>{g.items.length} món</small></h2>
          <div className="dish-grid">
            {g.items.map((d) => (
              <article key={d.id} className={`dish-card ${d.status !== 'available' ? 'is-off' : ''}`}>
                <DishImage dish={d} />
                <div className="dish-body">
                  <div className="dish-top">
                    <h3>{d.name}</h3>
                    {d.status !== 'available' && <Badge tone="gray">Tạm ngừng</Badge>}
                  </div>
                  <p className="muted small">{d.description}</p>
                  <div className="price">{formatVND(d.price)}</div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
