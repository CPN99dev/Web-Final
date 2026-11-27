import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Loader2, Search, Power } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';
import { PageHeader, Spinner, Empty, Badge, Modal, Field, ConfirmModal } from '../../components/ui/UI';
import { DishImage } from '../../components/ui/DishImage';

const emptyDish = { name: '', category_id: '', price: '', description: '', image_url: '', status: 'available' };
const emptyCat = { name: '', description: '', sort_order: 0 };

// Nhân viên quản lý danh mục và món ăn
export const MenuManager = () => {
  const { toast } = useApp();
  const [cats, setCats] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('');
  const [q, setQ] = useState('');
  const [dishForm, setDishForm] = useState(null); // {id?, ...}
  const [catForm, setCatForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null); // {type, item}

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getCategories(), api.getDishes()])
      .then(([c, d]) => { setCats(c); setDishes(d); })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [toast]);
  useEffect(load, [load]);

  const openDish = (d) => { setErrors({}); setDishForm(d ? { ...d, image_url: d.image_url || '', description: d.description || '' } : { ...emptyDish, category_id: catFilter || cats[0]?.id || '' }); };
  const openCat = (c) => { setErrors({}); setCatForm(c ? { ...c, description: c.description || '' } : { ...emptyCat }); };

  const saveDish = async () => {
    const f = dishForm;
    const errs = {};
    if (!f.name.trim()) errs.name = 'Vui lòng nhập tên món';
    if (!f.category_id) errs.category_id = 'Vui lòng chọn danh mục';
    if (f.price === '' || Number(f.price) < 0 || Number.isNaN(Number(f.price))) errs.price = 'Giá phải là số không âm';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const payload = { ...f, price: Number(f.price), category_id: Number(f.category_id) };
      const res = f.id ? await api.updateDish(f.id, payload) : await api.createDish(payload);
      toast(res.message); setDishForm(null); load();
    } catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const saveCat = async () => {
    if (!catForm.name.trim()) return setErrors({ name: 'Vui lòng nhập tên danh mục' });
    setSaving(true);
    try {
      const res = catForm.id ? await api.updateCategory(catForm.id, catForm) : await api.createCategory(catForm);
      toast(res.message); setCatForm(null); load();
    } catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast('Ảnh tối đa 2MB', 'error');
    setUploading(true);
    try {
      const res = await api.uploadDishImage(file);
      setDishForm((f) => ({ ...f, image_url: res.url }));
    } catch (e) { toast(e.message, 'error'); } finally { setUploading(false); }
  };

  const toggle = async (d) => {
    try {
      const res = await api.setDishStatus(d.id, d.status === 'available' ? 'unavailable' : 'available');
      toast(res.message); load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const doDelete = async () => {
    setSaving(true);
    try {
      const res = deleting.type === 'dish' ? await api.deleteDish(deleting.item.id) : await api.deleteCategory(deleting.item.id);
      toast(res.message); setDeleting(null);
      if (deleting.type === 'cat' && String(catFilter) === String(deleting.item.id)) setCatFilter('');
      load();
    } catch (e) { toast(e.message, 'error'); setDeleting(null); } finally { setSaving(false); }
  };

  const shown = dishes.filter((d) => (!catFilter || String(d.category_id) === String(catFilter)) && d.name.toLowerCase().includes(q.trim().toLowerCase()));
  const setD = (k) => (e) => setDishForm({ ...dishForm, [k]: e.target.value });

  return (
    <div>
      <PageHeader title="Quản lý thực đơn" subtitle="Thêm, sửa danh mục và món ăn; bật/tắt trạng thái phục vụ"
        actions={<>
          <button className="btn btn-ghost" onClick={() => openCat(null)}><Plus size={16} /> Danh mục</button>
          <button className="btn btn-primary" onClick={() => openDish(null)}><Plus size={16} /> Món ăn</button>
        </>} />

      {loading ? <Spinner /> : (
        <div className="split">
          <div className="card no-pad side-list">
            <button className={`side-item ${!catFilter ? 'active' : ''}`} onClick={() => setCatFilter('')}>
              <span>Tất cả món</span><Badge>{dishes.length}</Badge>
            </button>
            {cats.map((c) => (
              <div key={c.id} className={`side-item ${String(catFilter) === String(c.id) ? 'active' : ''}`} onClick={() => setCatFilter(c.id)}>
                <span>{c.name}</span>
                <span className="side-tools">
                  <Badge>{c.dish_count}</Badge>
                  <button className="icon-btn" onClick={(e) => { e.stopPropagation(); openCat(c); }} title="Sửa"><Pencil size={14} /></button>
                  <button className="icon-btn danger" onClick={(e) => { e.stopPropagation(); setDeleting({ type: 'cat', item: c }); }} title="Xoá"><Trash2 size={14} /></button>
                </span>
              </div>
            ))}
          </div>

          <div>
            <div className="input-icon card-input">
              <Search size={16} />
              <input placeholder="Tìm món..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {!shown.length ? <Empty title="Chưa có món" /> : (
              <div className="card no-pad scroll-x">
                <table className="tbl">
                  <thead><tr><th>Món</th><th>Danh mục</th><th className="num">Giá</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {shown.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <div className="cell-media">
                            <DishImage dish={d} className="xs" />
                            <div><strong>{d.name}</strong><div className="muted small clamp">{d.description}</div></div>
                          </div>
                        </td>
                        <td>{d.category_name}</td>
                        <td className="num">{formatVND(d.price)}</td>
                        <td>{d.status === 'available' ? <Badge tone="green">Đang phục vụ</Badge> : <Badge tone="gray">Tạm ngừng</Badge>}</td>
                        <td className="actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => toggle(d)} title={d.status === 'available' ? 'Tạm ngừng' : 'Mở bán'}><Power size={15} /></button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openDish(d)} title="Sửa"><Pencil size={15} /></button>
                          <button className="btn btn-danger-ghost btn-sm" onClick={() => setDeleting({ type: 'dish', item: d })} title="Xoá"><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal open={!!dishForm} title={dishForm?.id ? 'Sửa món ăn' : 'Thêm món ăn'} onClose={() => setDishForm(null)}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setDishForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={saveDish} disabled={saving || uploading}>{saving && <Loader2 size={16} className="spin" />} Lưu</button>
        </>}>
        {dishForm && (
          <>
            <Field label="Tên món" error={errors.name} required><input value={dishForm.name} onChange={setD('name')} autoFocus /></Field>
            <div className="grid-2">
              <Field label="Danh mục" error={errors.category_id} required>
                <select value={dishForm.category_id} onChange={setD('category_id')}>
                  <option value="">— Chọn —</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Giá (đ)" error={errors.price} required>
                <input type="number" min="0" step="1000" value={dishForm.price} onChange={setD('price')} />
              </Field>
            </div>
            <Field label="Mô tả"><textarea rows="2" value={dishForm.description} onChange={setD('description')} /></Field>
            <Field label="Trạng thái phục vụ">
              <select value={dishForm.status} onChange={setD('status')}>
                <option value="available">Đang phục vụ</option>
                <option value="unavailable">Tạm ngừng</option>
              </select>
            </Field>
            <Field label="Hình ảnh" hint="Tải ảnh (≤ 2MB) hoặc dán đường dẫn ảnh">
              <div className="img-picker">
                <DishImage dish={{ ...dishForm, category_name: cats.find((c) => String(c.id) === String(dishForm.category_id))?.name }} className="sm" />
                <div className="grow">
                  <input value={dishForm.image_url} onChange={setD('image_url')} placeholder="https://... hoặc /uploads/..." />
                  <label className="btn btn-ghost btn-sm file-btn">
                    {uploading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />} Chọn ảnh
                    <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0])} />
                  </label>
                </div>
              </div>
            </Field>
          </>
        )}
      </Modal>

      <Modal open={!!catForm} title={catForm?.id ? 'Sửa danh mục' : 'Thêm danh mục'} onClose={() => setCatForm(null)} size="sm"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setCatForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={saveCat} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Lưu</button>
        </>}>
        {catForm && (
          <>
            <Field label="Tên danh mục" error={errors.name} required><input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} autoFocus /></Field>
            <Field label="Mô tả"><input value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} /></Field>
            <Field label="Thứ tự hiển thị" error={errors.sort_order}><input type="number" value={catForm.sort_order} onChange={(e) => setCatForm({ ...catForm, sort_order: e.target.value })} /></Field>
          </>
        )}
      </Modal>

      <ConfirmModal open={!!deleting} danger title="Xác nhận xoá" confirmText="Xoá" busy={saving}
        message={deleting && `Xoá ${deleting.type === 'dish' ? 'món' : 'danh mục'} "${deleting.item.name}"? Thao tác không thể hoàn tác.`}
        onConfirm={doDelete} onClose={() => setDeleting(null)} />
    </div>
  );
};
