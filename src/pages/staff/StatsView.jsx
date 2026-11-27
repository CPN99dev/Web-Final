import React, { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Users, XCircle, UserX, Trophy } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { toISODate, addDays, formatDate, formatVND } from '../../utils/formatters';
import { PageHeader, Spinner, Empty } from '../../components/ui/UI';

const SERIES = [
  { key: 'total_bookings', label: 'Lượt đặt', cls: 's-total' },
  { key: 'arrived_guests', label: 'Khách đã đến', cls: 's-guests' },
  { key: 'cancelled', label: 'Lượt huỷ', cls: 's-cancel' }
];

// Thống kê lượt đặt, số khách đã đến, lượt huỷ theo ngày/khung giờ + món đặt trước nhiều nhất
export const StatsView = () => {
  const { toast } = useApp();
  const [range, setRange] = useState({ from: addDays(toISODate(), -9), to: toISODate() });
  const [groupBy, setGroupBy] = useState('date');
  const [data, setData] = useState(null);
  const [top, setTop] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    if (range.to < range.from) return toast('Ngày kết thúc phải sau ngày bắt đầu', 'error');
    setLoading(true);
    Promise.all([api.getStatsOverview({ ...range, group_by: groupBy }), api.getTopDishes({ ...range, limit: 8 })])
      .then(([o, t]) => { setData(o); setTop(t); })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [range, groupBy, toast]);
  useEffect(load, [load]);

  const preset = (days) => setRange({ from: addDays(toISODate(), -(days - 1)), to: toISODate() });
  const max = data ? Math.max(1, ...data.rows.flatMap((r) => SERIES.map((s) => r[s.key]))) : 1;
  const topMax = Math.max(1, ...top.map((t) => t.total_quantity));
  const t = data?.totals;
  const label = (k) => (groupBy === 'date' ? formatDate(k).slice(0, 5) : k);

  return (
    <div>
      <PageHeader title="Thống kê hoạt động" subtitle="Số lượt đặt, số khách đã đến và số lượt huỷ theo ngày hoặc khung giờ" />

      <div className="card filter-bar">
        <span>Từ</span><input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        <span>đến</span><input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        <button className="btn btn-ghost btn-sm" onClick={() => preset(1)}>Hôm nay</button>
        <button className="btn btn-ghost btn-sm" onClick={() => preset(7)}>7 ngày</button>
        <button className="btn btn-ghost btn-sm" onClick={() => preset(30)}>30 ngày</button>
        <div className="seg seg-sm">
          <button className={groupBy === 'date' ? 'active' : ''} onClick={() => setGroupBy('date')}>Theo ngày</button>
          <button className={groupBy === 'slot' ? 'active' : ''} onClick={() => setGroupBy('slot')}>Theo khung giờ</button>
        </div>
      </div>

      {loading || !data ? <Spinner /> : (
        <>
          <div className="kpis">
            <div className="kpi"><CalendarCheck /><div><b>{t.total_bookings}</b><span>Lượt đặt</span></div></div>
            <div className="kpi"><Users /><div><b>{t.arrived_guests}</b><span>Khách đã đến ({t.arrived_bookings} phiếu)</span></div></div>
            <div className="kpi"><XCircle /><div><b>{t.cancelled}</b><span>Lượt huỷ</span></div></div>
            <div className="kpi"><UserX /><div><b>{t.no_show}</b><span>Không đến</span></div></div>
          </div>

          {!data.rows.length ? <Empty title="Không có dữ liệu trong khoảng thời gian này" /> : (
            <div className="card">
              <div className="chart-head">
                <h3 className="card-title">Biểu đồ {groupBy === 'date' ? 'theo ngày' : 'theo khung giờ'}</h3>
                <div className="chart-legend">{SERIES.map((s) => <span key={s.key}><i className={s.cls} />{s.label}</span>)}</div>
              </div>
              <div className="bars" role="img" aria-label="Biểu đồ cột lượt đặt, khách đã đến, lượt huỷ">
                {data.rows.map((r) => (
                  <div key={r.group_key} className="bar-group">
                    <div className="bar-stack">
                      {SERIES.map((s) => (
                        <div key={s.key} className={`bar ${s.cls}`} style={{ height: `${(r[s.key] / max) * 100}%` }} title={`${s.label}: ${r[s.key]}`}>
                          {r[s.key] > 0 && <span>{r[s.key]}</span>}
                        </div>
                      ))}
                    </div>
                    <div className="bar-label">{label(r.group_key)}</div>
                  </div>
                ))}
              </div>

              <div className="scroll-x">
                <table className="tbl tbl-compact">
                  <thead>
                    <tr><th>{groupBy === 'date' ? 'Ngày' : 'Khung giờ'}</th><th className="num">Lượt đặt</th><th className="num">Khách đã đến</th><th className="num">Hoàn thành</th><th className="num">Lượt huỷ</th><th className="num">Không đến</th><th className="num">Chờ phục vụ</th><th className="num">Tiền món (HT)</th></tr>
                  </thead>
                  <tbody>
                    {data.rows.map((r) => (
                      <tr key={r.group_key}>
                        <td>{groupBy === 'date' ? formatDate(r.group_key, true) : r.group_key}</td>
                        <td className="num">{r.total_bookings}</td><td className="num">{r.arrived_guests}</td><td className="num">{r.completed}</td>
                        <td className="num">{r.cancelled}</td><td className="num">{r.no_show}</td><td className="num">{r.pending}</td>
                        <td className="num">{formatVND(r.preorder_revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td>Tổng</td><td className="num">{t.total_bookings}</td><td className="num">{t.arrived_guests}</td><td className="num">{t.completed}</td>
                      <td className="num">{t.cancelled}</td><td className="num">{t.no_show}</td><td className="num">{t.pending}</td><td className="num">{formatVND(t.preorder_revenue)}</td></tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="card-title"><Trophy size={18} /> Món được đặt trước nhiều nhất <small className="muted">(tính trên phiếu Hoàn thành)</small></h3>
            {!top.length ? <p className="muted">Chưa có phiếu hoàn thành có đặt món.</p> : (
              <ol className="top-list">
                {top.map((d, i) => (
                  <li key={d.dish_id}>
                    <span className="rank">{i + 1}</span>
                    <div className="grow">
                      <div className="top-row"><strong>{d.name}</strong><span className="muted small">{d.category_name}</span>
                        <span className="push">{d.total_quantity} phần · {formatVND(d.total_amount)}</span></div>
                      <div className="hbar"><div style={{ width: `${(d.total_quantity / topMax) * 100}%` }} /></div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </>
      )}
    </div>
  );
};
