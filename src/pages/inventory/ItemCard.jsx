import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Printer, Package } from 'lucide-react';
import { api } from '../../lib/api';
import { fmtMoney, fmtDate } from '../../lib/format';

export default function ItemCard() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const today  = new Date().toISOString().slice(0, 10);
  const yStart = new Date().getFullYear() + '-01-01';
  const [from, setFrom] = useState(yStart);
  const [to, setTo]     = useState(today);
  const [warehouseId, setWarehouseId] = useState('');

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => api.get('/api/inventory/stock/warehouses').then(r => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['item-card', id, warehouseId, from, to],
    queryFn: () => api.get(`/api/inventory/items/${id}/card`, {
      params: { warehouse_id: warehouseId, from, to },
    }).then(r => r.data),
  });

  const chipFor = (type) => {
    const map = {
      in:         'badge-green',
      out:        'badge-rose',
      transfer:   'badge-blue',
      adjustment: 'badge-yellow',
    };
    return map[type] || 'badge-gray';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Link to="/inventory/items" className="btn-ghost">
          <ArrowLeft size={14}/> {isAr ? 'رجوع' : 'Back'}
        </Link>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Package size={22} className="text-brand-700"/>
          {isAr ? 'كارت الصنف' : 'Item Card'}
        </h1>
        {data?.item && (
          <div className="text-sm text-gray-600">
            <span className="font-mono ms-2">{data.item.sku}</span>
            <span className="ms-2">— {isAr && data.item.name_ar ? data.item.name_ar : data.item.name}</span>
          </div>
        )}
        <button className="ms-auto btn-ghost" onClick={() => window.print()}>
          <Printer size={14}/> {isAr ? 'طباعة' : 'Print'}
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="label">{isAr ? 'المخزن' : 'Warehouse'}</label>
            <select className="input" value={warehouseId} onChange={e => setWarehouseId(e.target.value)}>
              <option value="">{isAr ? 'كل المخازن' : 'All warehouses'}</option>
              {(warehouses || []).map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('common.from')}</label>
            <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('common.to')}</label>
            <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* KPIs */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="kpi bg-surface-violet">
            <div className="flex-1">
              <div className="text-xs text-gray-600">{isAr ? 'رصيد افتتاحي' : 'Opening Balance'}</div>
              <div className="text-xl font-bold font-mono">{Number(data.opening).toLocaleString()}</div>
            </div>
          </div>
          <div className="kpi bg-surface-mint">
            <div className="flex-1">
              <div className="text-xs text-gray-600">{isAr ? 'إجمالي الوارد' : 'Total In'}</div>
              <div className="text-xl font-bold font-mono text-emerald-700">+{Number(data.total_in).toLocaleString()}</div>
            </div>
          </div>
          <div className="kpi bg-surface-rose">
            <div className="flex-1">
              <div className="text-xs text-gray-600">{isAr ? 'إجمالي الصادر' : 'Total Out'}</div>
              <div className="text-xl font-bold font-mono text-rose-700">-{Number(data.total_out).toLocaleString()}</div>
            </div>
          </div>
          <div className="kpi bg-surface-sky">
            <div className="flex-1">
              <div className="text-xs text-gray-600">{isAr ? 'رصيد ختامي' : 'Closing Balance'}</div>
              <div className="text-xl font-bold font-mono">{Number(data.closing).toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {/* Ledger table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>{isAr ? 'التاريخ' : 'Date'}</th>
                <th>{isAr ? 'النوع' : 'Type'}</th>
                <th>{isAr ? 'المخزن' : 'Warehouse'}</th>
                <th>{isAr ? 'المرجع' : 'Reference'}</th>
                <th>{isAr ? 'ملاحظات' : 'Notes'}</th>
                <th className="text-end">{isAr ? 'وارد' : 'In'}</th>
                <th className="text-end">{isAr ? 'صادر' : 'Out'}</th>
                <th className="text-end">{isAr ? 'سعر الوحدة' : 'Unit Cost'}</th>
                <th className="text-end bg-brand-50/60">{isAr ? 'الرصيد' : 'Running Balance'}</th>
              </tr>
            </thead>
            <tbody>
              {/* Opening row */}
              {data && (
                <tr className="bg-amber-50/40 font-semibold">
                  <td className="text-xs">{from}</td>
                  <td colSpan={6} className="text-end text-xs">{isAr ? 'رصيد افتتاحي' : 'Opening Balance'}</td>
                  <td></td>
                  <td className="text-end font-mono bg-amber-100">{Number(data.opening).toLocaleString()}</td>
                </tr>
              )}
              {isLoading && <tr><td colSpan={9} className="text-center py-6 text-gray-500">{t('common.loading')}</td></tr>}
              {!isLoading && data?.rows?.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="text-xs">{fmtDate(r.date)}</td>
                  <td><span className={`${chipFor(r.type)} text-xs capitalize`}>{r.type}</span></td>
                  <td className="text-xs">{r.warehouse?.name || '—'}</td>
                  <td className="text-xs font-mono text-gray-500 max-w-xs truncate" title={r.reference}>{r.reference}</td>
                  <td className="text-xs text-gray-500 max-w-xs truncate" title={r.notes}>{r.notes}</td>
                  <td className="text-end font-mono text-emerald-700">{r.in ? r.in.toLocaleString() : ''}</td>
                  <td className="text-end font-mono text-rose-700">{r.out ? r.out.toLocaleString() : ''}</td>
                  <td className="text-end font-mono text-xs">{r.unit_cost ? fmtMoney(r.unit_cost) : ''}</td>
                  <td className="text-end font-mono bg-brand-50/40">{Number(r.balance).toLocaleString()}</td>
                </tr>
              ))}
              {!isLoading && data && !data.rows?.length && (
                <tr><td colSpan={9} className="text-center py-8 text-gray-500">{isAr ? 'لا توجد حركات في الفترة المحددة' : 'No movements in the selected period'}</td></tr>
              )}
              {/* Closing row */}
              {data && (
                <tr className="bg-brand-50 font-semibold border-t-2">
                  <td className="text-xs">{to}</td>
                  <td colSpan={6} className="text-end text-xs">{isAr ? 'رصيد ختامي' : 'Closing Balance'}</td>
                  <td></td>
                  <td className="text-end font-mono bg-brand-100">{Number(data.closing).toLocaleString()}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
