import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getParentLinkedChildren } from '../services/dbService';
import { readStorageJson, writeStorageJson } from '../utils/platformHelpers';
import { playSuccessChime } from '../utils/soundEffects';
import { Breadcrumb } from '../components/Breadcrumb';

export const ParentTeacherFollowupReport = () => {
  const { showToast } = useApp();
  const { role, user } = useAuth();
  const [linkedChildName, setLinkedChildName] = useState('الطالب المرتبط بحسابك');
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [parentNote, setParentNote] = useState('');
  const [selectedMeetingTime, setSelectedMeetingTime] = useState('الثلاثاء 04:30 مساءً (عن بُعد)');
  const [meetingTopic, setMeetingTopic] = useState('');
  const [notesHistory, setNotesHistory] = useState(() => readStorageJson('math_smart_parent_notes_v1', []));
  const [meetingsHistory, setMeetingsHistory] = useState(() => readStorageJson('math_smart_meetings_v1', []));

  useEffect(() => {
    let mounted = true;
    const loadLinked = async () => {
      if (role === 'parent' && user?.id) {
        const res = await getParentLinkedChildren(user.id);
        if (mounted && res.success && res.data?.[0]?.student?.full_name) {
          setLinkedChildName(res.data[0].student.full_name);
        }
      }
    };
    loadLinked();
    return () => { mounted = false; };
  }, [role, user?.id]);

  useEffect(() => {
    writeStorageJson('math_smart_parent_notes_v1', notesHistory);
  }, [notesHistory]);

  useEffect(() => {
    writeStorageJson('math_smart_meetings_v1', meetingsHistory);
  }, [meetingsHistory]);

  const handleSendNote = (e) => {
    e.preventDefault();
    if (!parentNote.trim()) {
      showToast('يرجى كتابة الرسالة قبل الإرسال!', 'warning');
      return;
    }
    const newEntry = {
      id: Date.now(),
      text: parentNote.trim(),
      sentAt: new Date().toLocaleDateString('ar-SA')
    };
    setNotesHistory(prev => [newEntry, ...prev]);
    playSuccessChime();
    showToast('تم إرسال وحفظ رسالتكم إلى الأستاذ طارق العمري بنجاح!', 'success');
    setParentNote('');
  };

  const handleBookMeeting = (e) => {
    e.preventDefault();
    const newMeeting = {
      id: Date.now(),
      time: selectedMeetingTime,
      topic: meetingTopic.trim() || 'متابعة الخطة الإثرائية والأداء الدراسي',
      bookedAt: new Date().toLocaleDateString('ar-SA')
    };
    setMeetingsHistory(prev => [newMeeting, ...prev]);
    playSuccessChime();
    showToast(`تم حجز موعد الاجتماع مع المعلم: ${selectedMeetingTime}`, 'success');
    setMeetingTopic('');
    setShowMeetingModal(false);
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            label: role === 'admin' ? 'إدارة النظام' : role === 'parent' ? 'بوابة ولي الأمر' : 'بوابة المعلم والإشراف',
            screen: role === 'admin' ? '07' : role === 'parent' ? '16' : '02',
            icon: role === 'admin' ? '🛠️' : role === 'parent' ? '👨‍👩‍👧' : '👨‍🏫'
          },
          { label: 'متابعة نواتج تعلّم الطالب', icon: '📋' }
        ]}
        backTo={role === 'admin' ? '07' : role === 'parent' ? '16' : '02'}
        backLabel={role === 'admin' ? 'إدارة السجلات' : role === 'parent' ? 'لوحة ولي الأمر' : 'لوحة المعلم'}
        tag="متابعة الأسرة"
      />

      <div className="page-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge badge-success">تقرير دوري معتمد</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>متابعة الأداء والمهام</span>
            </div>
            <h1 className="hero-title">تقرير متابعة الطالب: {linkedChildName}</h1>
            <p className="hero-subtitle">
              التواصل التكاملي بين المعلم وولي الأمر لمتابعة نواتج التعلم وسلوك التفكير الرياضي
            </p>
          </div>

          <button type="button" onClick={() => setShowMeetingModal(true)} className="btn btn-primary">
            📅 حجز موعد اجتماع مع المعلم
          </button>
        </div>
      </div>

      {/* METRICS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>الحضور والتفاعل الصفي</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#10b981', fontFamily: 'var(--font-en)' }}>98%</div>
          <span style={{ fontSize: '11px', color: '#10b981' }}>ملتزم ومبادر جداً</span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>تسليم الواجبات في موعدها</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#0284c7', fontFamily: 'var(--font-en)' }}>100%</div>
          <span style={{ fontSize: '11px', color: '#0284c7' }}>14 من 14 واجب مكتمل</span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>التقييم الذكي التراكمي</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#f59e0b', fontFamily: 'var(--font-en)' }}>92%</div>
          <span style={{ fontSize: '11px', color: '#f59e0b' }}>مستوى متقدم (Advanced)</span>
        </div>

        <div className="glass-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>المنافسة والروح الرياضية</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#f97316', fontFamily: 'var(--font-en)' }}>ممتاز</div>
          <span style={{ fontSize: '11px', color: '#f97316' }}>تعاوني مع زملائه في الفريق</span>
        </div>
      </div>

      {/* TEACHER NOTE CARD */}
      <div className="glass-card" style={{ marginBottom: '32px', padding: '30px', borderColor: 'rgba(13, 148, 136, 0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#0d9488', padding: '6px', flexShrink: 0 }}>
            <img src="/assets/avatar_math_wizard.svg" alt="Teacher" style={{ width: '100%', height: '100%' }} />
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-heading)' }}>
              ملاحظة وتوصية معلم المادة: أ. طارق عبدالملك العمري
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              معلم أول الرياضيات - مدارس رواد المعرفة
            </div>
          </div>
        </div>

        <div style={{
          background: 'var(--bg-inset)',
          borderRight: '4px solid #0d9488',
          padding: '20px 24px',
          borderRadius: '12px',
          fontSize: '14px',
          lineHeight: 1.8,
          color: 'var(--text-body)',
          marginBottom: '20px'
        }}>
          "يسرني إحاطتكم بأن الطالب فهد يظهر نبوغاً وشغفاً لافتاً في التفكير الجبري واستنتاج العلاقات بين المتغيرات. لقد حل جميع اختبارات الوحدة الثانية بكفاءة عالية وأظهر سرعة بديهة في حلبة التحديات المباشرة. نقترح الاستمرار في تشجيعه على حل المسائل الإثرائية، ومساعدته على تنظيم وقت التدريب بانتظام للحفاظ على وتيرة التميز."
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setCurrentScreen('01')}
            className="btn btn-primary"
            style={{ fontSize: '13px' }}
          >
            {role === 'parent' ? 'استعراض التقييم الذكي وشهادة التفوق للابن (01) 🏆' : 'استعراض آخر تقييم ذكي للطالب (01) 📊'}
          </button>
          {role === 'parent' ? (
            <button
              type="button"
              onClick={() => setCurrentScreen('17')}
              className="btn btn-secondary"
              style={{ fontSize: '13px' }}
            >
              استعراض مقررات ومنهج صف الابن (17) 📖
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentScreen('08')}
              className="btn btn-secondary"
              style={{ fontSize: '13px' }}
            >
              عرض مصفوفة المهارات والتحليلات الأكاديمية (08) 📈
            </button>
          )}
        </div>
      </div>

      {/* PARENT INTERACTIVE FEEDBACK */}
      <div className="glass-card" style={{ padding: '30px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '14px' }}>
          إرسال رسالة أو استفسار للمعلم:
        </h3>
        <form onSubmit={handleSendNote}>
          <div className="form-group">
            <textarea
              rows={3}
              value={parentNote}
              onChange={(e) => setParentNote(e.target.value)}
              placeholder="اكتب رسالتك أو استفسارك هنا (مثال: شكراً أستاذ طارق، نود الاستفسار عن مواعيد الأنشطة الإثرائية القادمة)..."
              className="form-textarea"
            />
          </div>
          <button type="submit" className="btn btn-success" style={{ padding: '10px 24px' }}>
            إرسال الملاحظة للمعلم 📨
          </button>
        </form>

        {(meetingsHistory.length > 0 || notesHistory.length > 0) && (
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border-card)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {meetingsHistory.length > 0 && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#0284c7', marginBottom: '8px' }}>
                  📅 مواعيد الاجتماعات المحجوزة ({meetingsHistory.length}):
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {meetingsHistory.map(m => (
                    <div key={m.id} style={{ padding: '10px 14px', background: 'var(--bg-inset)', borderRadius: '10px', border: '1px solid var(--border-card)', fontSize: '13px' }}>
                      <strong style={{ color: 'var(--text-heading)' }}>{m.time}</strong> — <span style={{ color: 'var(--text-body)' }}>{m.topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {notesHistory.length > 0 && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#10b981', marginBottom: '8px' }}>
                  📨 سجل الرسائل المرسلة ({notesHistory.length}):
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {notesHistory.map(n => (
                    <div key={n.id} style={{ padding: '10px 14px', background: 'var(--bg-inset)', borderRadius: '10px', border: '1px solid var(--border-card)', fontSize: '13px', color: 'var(--text-body)' }}>
                      {n.text} <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({n.sentAt})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOOK MEETING MODAL */}
      {showMeetingModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--bg-modal)',
            border: '1px solid var(--border-card)',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '480px',
            padding: '30px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '16px' }}>
              حجز موعد اجتماع تشاوري مع المعلم
            </h3>
            <form onSubmit={handleBookMeeting}>
              <div className="form-group">
                <label className="form-label">اختر الموعد المتاح:</label>
                <select
                  value={selectedMeetingTime}
                  onChange={(e) => setSelectedMeetingTime(e.target.value)}
                  className="form-select"
                >
                  <option value="الثلاثاء 04:30 مساءً (عن بُعد)">الثلاثاء 04:30 مساءً (اجتماع مرئي عن بُعد)</option>
                  <option value="الأربعاء 05:00 مساءً (عن بُعد)">الأربعاء 05:00 مساءً (اجتماع مرئي عن بُعد)</option>
                  <option value="الخميس 10:30 صباحاً (حضوري بالمدرسة)">الخميس 10:30 صباحاً (حضوري بالمدرسة)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">محور النقاش الأساسي:</label>
                <input
                  type="text"
                  value={meetingTopic}
                  onChange={(e) => setMeetingTopic(e.target.value)}
                  placeholder="مثال: الخطة الإثرائية للاستعداد لأولمبياد الرياضيات"
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  تأكيد الحجز والإرسال 📅
                </button>
                <button
                  type="button"
                  onClick={() => setShowMeetingModal(false)}
                  className="btn btn-secondary"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
