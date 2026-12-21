import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Building } from 'lucide-react';
import { api } from '../../lib/api';
import { fmtMoney } from '../../lib/format';

export default function TrialBalance() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const today = new Date().toISOString().slice(0, 10);
  const yStart = new Date().getFullYear() + '-01-01';
  const [from, setFrom] = useState(yStart);
  const [to, setTo] = useState(today);
  const [companyId, setCompanyId] = useState('');
  const [branchId, setBranchId] = useState('');

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => api.get('/api/lookups/companies').then(r => r.data).catch(() => []),
  });
  const { data: branches } = useQuery({
    queryKey: ['branches', companyId],
    queryFn: () => api.get('/api/lookups/branches', { params: companyId ? { company_id: companyId } : {} }).then(r => r.data).catch(() => []),
  });
  // Reset branch when company changes
  useEffect(() => { setBranchId(''); }, [companyId]);

  const { data, isLoading } = useQuery({
    queryKey: ['tb', from, to, companyId, branchId],
    queryFn: () => api.get('/api/finance/reports/trial-balance', {
      params: {
        from, to,
        ...(companyId ? { company_id: companyId } : {}),
        ...(branchId  ? { branch_id:  branchId  } : {}),
      },
    }).then(r => r.data),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t('finance.report.trial_balance')}</h1>

      <div className="card">
        <div className="card-body grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="label">{t('common.from')}</label>
            <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('common.to')}</label>
            <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <Building size={12} className="text-brand-700" />
              {isAr ? 'الشركة' : 'Company'}
            </label>
            <select className="input" value={companyId} onChange={e => setCompanyId(e.target.value)}>
              <option value="">{isAr ? 'كل الشركات' : 'All companies'}</option>
              {(companies || []).map(c => (
                <option key={c.id} value={c.id}>{isAr && c.name_ar ? c.name_ar : c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('common.branch')}</label>
            <select className="input" value={branchId} onChange={e => setBranchId(e.target.value)}>
              <option value="">{t('common.all_branches')}</option>
              {(branches || []).map(b => (
                <option key={b.id} value={b.id}>{isAr && b.name_ar ? b.name_ar : b.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Account</th>
                <th>Type</th>
                <th className="text-end bg-amber-50/60">Opening Debit</th>
                <th className="text-end bg-amber-50/60">Opening Credit</th>
                <th className="text-end">Debit Movement</th>
                <th className="text-end">Credit Movement</th>
                <th className="text-end">Debit Balance</th>
                <th className="text-end">Credit Balance</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={9} className="text-center py-6">{t('common.loading')}</td></tr>}
              {!isLoading && (data?.rows || []).map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="font-mono">{r.code}</td>
                  <td>
                    {isAr && r.name_ar ? r.name_ar : r.name}
                    <span className="text-xs text-gray-400 ms-1">{isAr ? r.name : r.name_ar}</span>
                  </td>
                  <td className="text-xs">{r.account_type}</td>
                  <td className="text-end font-mono bg-amber-50/40">{r.opening_debit ? fmtMoney(r.opening_debit) : ''}</td>
                  <td className="text-end font-mono bg-amber-50/40">{r.opening_credit ? fmtMoney(r.opening_credit) : ''}</td>
                  <td className="text-end font-mono">{r.debit_sum ? fmtMoney(r.debit_sum) : ''}</td>
                  <td className="text-end font-mono">{r.credit_sum ? fmtMoney(r.credit_sum) : ''}</td>
                  <td className="text-end font-mono">{r.debit_balance ? fmtMoney(r.debit_balance) : ''}</td>
                  <td className="text-end font-mono">{r.credit_balance ? fmtMoney(r.credit_balance) : ''}</td>
                </tr>
              ))}
              {data?.totals && (
                <tr className="bg-gray-100 font-semibold border-t-2">
                  <td colSpan={3} className="text-end">{t('common.total')}</td>
                  <td className="text-end font-mono bg-amber-100">{fmtMoney(data.totals.opening_debit)}</td>
                  <td className="text-end font-mono bg-amber-100">{fmtMoney(data.totals.opening_credit)}</td>
                  <td className="text-end font-mono">{fmtMoney(data.totals.debit_sum)}</td>
                  <td className="text-end font-mono">{fmtMoney(data.totals.credit_sum)}</td>
                  <td className="text-end font-mono">{fmtMoney(data.totals.debit_balance)}</td>
                  <td className="text-end font-mono">{fmtMoney(data.totals.credit_balance)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
