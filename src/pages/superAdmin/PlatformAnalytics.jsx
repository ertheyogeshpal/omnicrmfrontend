import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { TrendingUp, AlertTriangle, Calendar, PhoneCall, MessageCircle } from 'lucide-react';
import { getWhatsAppLink } from '../../utils/commLinks';

const PlatformAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState(() => {
    const end = new Date();
    const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
    return {
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10)
    };
  });

  const fetchAnalytics = async (range = dateRange) => {
    try {
      setLoading(true);
      const res = await api.get(`/super-admin/analytics?startDate=${range.startDate}&endDate=${range.endDate}`);
      setData(res.data?.data || {});
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const dayWiseSales = data?.dayWiseSales || [];
  const nonRenewedTenants = data?.nonRenewedTenants || [];
  const nonRenewalBuckets = data?.nonRenewalBuckets || {};

  const dayWiseChartOptions = {
    chart: { type: 'areaspline', backgroundColor: 'transparent', height: 290, reflow: true },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
      categories: dayWiseSales.length > 0 ? dayWiseSales.map((d) => d.date) : ['No Sales'],
      labels: { style: { color: '#64748b', fontSize: '11px' } }
    },
    yAxis: { title: { text: 'Customers Sold' }, min: 0, allowDecimals: false, gridLineColor: '#f1f5f9' },
    tooltip: { shared: true, valueSuffix: ' sales' },
    series: [
      {
        name: 'Customers Sold',
        data: dayWiseSales.length > 0 ? dayWiseSales.map((d) => d.count) : [0],
        color: '#2563eb'
      }
    ]
  };

  const nonRenewalChartOptions = {
    chart: { type: 'column', backgroundColor: 'transparent', height: 290, reflow: true },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
      categories: Object.keys(nonRenewalBuckets).length > 0 ? Object.keys(nonRenewalBuckets) : ['7-15 Days', '15-30 Days', '30+ Days'],
      labels: { style: { color: '#64748b', fontSize: '11px' } }
    },
    yAxis: { title: { text: 'Non-Renewed Businesses' }, min: 0, allowDecimals: false, gridLineColor: '#f1f5f9' },
    plotOptions: { column: { borderRadius: 5, colorByPoint: true } },
    series: [
      {
        name: 'Non-Renewed (>= 7 Days)',
        data: Object.values(nonRenewalBuckets),
        colors: ['#f59e0b', '#f97316', '#ef4444']
      }
    ]
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Sales &amp; Renewal Analytics
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Day-wise website sales &amp; businesses non-renewed for at least 1 week
          </p>
        </div>

        {/* Date Range Filter */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="date"
            className="form-input"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
          />
          <input
            type="date"
            className="form-input"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={() => fetchAnalytics(dateRange)}>
            Apply Range
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics...</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <TrendingUp size={18} color="#2563eb" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>Day-wise Sales (Customers Count)</h3>
              </div>
              <HighchartsReact highcharts={Highcharts} options={dayWiseChartOptions} />
            </div>

            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <AlertTriangle size={18} color="#ef4444" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>
                  Non-Renewal (At least 1 Week)
                </h3>
              </div>
              <HighchartsReact highcharts={Highcharts} options={nonRenewalChartOptions} />
            </div>
          </div>

          {/* Non-Renewed Businesses List */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '1rem' }}>
              Non-Renewed Businesses ({nonRenewedTenants.length})
            </h3>
            {nonRenewedTenants.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                No businesses expired for 7+ days.
              </div>
            ) : (
              <div className="table-container">
                <table className="table-compact" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Owner</th>
                      <th>Expired On</th>
                      <th>Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nonRenewedTenants.map((t) => (
                      <tr key={t._id}>
                        <td><strong>{t.companyName}</strong></td>
                        <td>{t.ownerName}</td>
                        <td><span className="badge badge-danger">{new Date(t.subscription.endDate).toLocaleDateString()}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <a href={`tel:${t.phone}`} className="action-btn-call" title="Call"><PhoneCall size={13} /></a>
                            <a href={getWhatsAppLink(t.phone, t.ownerName, 'Subscription Renewal')} target="_blank" rel="noopener noreferrer" className="action-btn-whatsapp" title="WhatsApp"><MessageCircle size={13} /></a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PlatformAnalytics;
