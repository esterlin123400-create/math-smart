import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getParentLinkedChildren, getStudentQuizResults } from '../services/dbService';

export const ParentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useApp();

  const [childrenLinks, setChildrenLinks] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [childResults, setChildResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadChildren = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const res = await getParentLinkedChildren(user.id);
      if (!mounted) return;
      setLoading(false);

      if (res.success && Array.isArray(res.data)) {
        setChildrenLinks(res.data);
        if (res.data.length > 0 && res.data[0].student?.id) {
          setSelectedChildId(res.data[0].student.id);
        }
      } else {
        showToast(res.error || 'تعذر جلب بيانات الأبناء المرتبطين.', 'warning');
      }
    };
    loadChildren();
    return () => { mounted = false; };
  }, [user?.id, showToast]);

  useEffect(() => {
    let mounted = true;
    const loadChildResults = async () => {
      if (!selectedChildId) {
        setChildResults([]);
        return;
      }
      const res = await getStudentQuizResults(selectedChildId);
      if (mounted && res.success) {
        setChildResults(res.data || []);
      }
    };
    loadChildResults();
    return () => { mounted = false; };
  }, [selectedChildId]);

  const activeChild = childrenLinks.find(c => c.student?.id === selectedChildId)?.student || null;

  return (
    <div>
      <div className="page-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge badge-success">بوابة ولي الأمر</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>مرحباً {user?.name}</span>
            </div>
            <h1 className="hero-title">متابعة مستوى الأبناء وتقدمهم الدراسي</h1>
            <p className="hero-subtitle">بيانات الأبناء المرتبطين بحسابك فقط (قراءة ومتابعة دون إمكانية تعديل المحتوى التعليمي)</p>
          </div>

          <button type="button" onClick={() => navigate('/parent/reports')} className="btn btn-primary">
            📋 تقرير المتابعة والتواصل مع المعلم
          </button>
        </div>
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
          جاري جلب بيانات الأبناء المرتبطين بحسابك...
        </div>
      ) : childrenLinks.length === 0 ? (
        <div className="glass-card" style={{ padding: '40px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>👨‍👩‍👧</div>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '8px' }}>
            لا يوجد أبناء مرتبطون بهذا الحساب حالياً
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', maxWidth: '520px', margin: '0 auto', lineHeight: 1.8 }}>
            لحماية خصوصية الطلاب، لا تظهر بيانات أي طالب إلا بعد ربط حسابك بحساب ابنك عبر إدارة المدرسة في جدول <code>parent_students</code>.
          </p>
        </div>
      ) : (
        <>
          {/* Linked Children Selector */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
            {childrenLinks.map((link) => {
              const st = link.student;
              if (!st) return null;
              const isSelected = st.id === selectedChildId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedChildId(st.id)}
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '10px 18px', borderRadius: '14px' }}
                >
                  <span>🎒</span>
                  <span>{st.full_name} ({st.grade})</span>
                </button>
              );
            })}
          </div>

          {activeChild && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '26px' }}>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>المستوى الحالي</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--primary)' }}>المستوى {activeChild.level ?? 1}</div>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>نقاط الخبرة</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#f97316' }}>{activeChild.xp ?? 0} XP</div>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>دقة الإجابات</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#10b981' }}>{activeChild.accuracy ?? 0}%</div>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>أيام الاستمرارية</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#0284c7' }}>{activeChild.streak ?? 0} يوم</div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '24px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '16px' }}>
                  آخر نتائج اختبارات وتقييمات {activeChild.full_name}
                </h2>
                {childResults.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    لا توجد اختبارات مسجلة لهذا الطالب حتى الآن.
                  </div>
                ) : (
                  <div className="table-responsive" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-card)', textAlign: 'right' }}>
                          <th style={{ padding: '10px' }}>الاختبار</th>
                          <th style={{ padding: '10px' }}>النتيجة</th>
                          <th style={{ padding: '10px' }}>النقاط المكتسبة</th>
                          <th style={{ padding: '10px' }}>التاريخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {childResults.map(r => (
                          <tr key={r.id} style={{ borderBottom: '1px solid var(--border-card)' }}>
                            <td style={{ padding: '10px', fontWeight: '700' }}>{r.exam_title}</td>
                            <td style={{ padding: '10px', color: '#10b981', fontWeight: '800' }}>{r.score}%</td>
                            <td style={{ padding: '10px' }}>+{r.earned_xp} XP</td>
                            <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{String(r.created_at || '').slice(0, 10)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
