import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath, getRoleNameArabic } from '../config/rbac';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const features = [
    {
      icon: '✍️',
      title: 'حل المسائل التفاعلي خطوة بخطوة',
      desc: 'بيئة تدريب ذكية تتيح للطالب كتابة المعادلات واستخدام لوحة الرموز الرياضية والسبورة الرقمية مع تحقق فوري من صحة الخطوات.'
    },
    {
      icon: '🤖',
      title: 'إرشاد وتوجيه ذكي بالذكاء الاصطناعي',
      desc: 'تحليل أخطاء الطالب وتقديم تلميحات تربوية موجهة تساعده على الفهم دون كشف الإجابة النهائية مباشرة.'
    },
    {
      icon: '⚡',
      title: 'حلبة التحديات والمحفزات التعليمية',
      desc: 'نظام نقاط خبرة وشارات ومبارزات رياضيات تفاعلية تجعل التدريب اليومي أكثر حماساً واستمرارية.'
    },
    {
      icon: '📊',
      title: 'متابعة أكاديمية وتقارير واضحة',
      desc: 'مؤشرات إتقان المهارات الرياضية والواجبات والاختبارات لعرض مستوى التقدم ونقاط القوة والتحسين.'
    }
  ];

  const roleGuides = [
    {
      icon: '🎒',
      title: 'للطلاب',
      accent: '#f97316',
      subtitle: 'تعلّم ذكي وتحديات محفّزة',
      points: [
        'الدخول إلى المناهج والوحدات الدراسية المنظمة حسب المرحلة والصف.',
        'التدرب على حل المسائل بالسبورة الذكية ولوحة الرموز الرياضية.',
        'متابعة التقدم والنتائج والشهادات ونقاط الإنجاز في لوحة خاصة بالطالب.'
      ]
    },
    {
      icon: '👨‍🏫',
      title: 'للمعلمين',
      accent: '#0d9488',
      subtitle: 'إدارة تعليمية ومتابعة دقيقة',
      points: [
        'متابعة الفصول الدراسية وأداء الطلاب المرتبطين بالمعلم فقط.',
        'إنشاء الدروس والأنشطة والواجبات وإدارة التقييمات بمرونة.',
        'استعراض تقارير الأداء والتواصل المنظم مع أولياء الأمور.'
      ]
    },
    {
      icon: '👨‍👩‍👧',
      title: 'لأولياء الأمور',
      accent: '#10b981',
      subtitle: 'اطمئنان وشراكة تربوية مستمرة',
      points: [
        'الاطلاع على مستوى الأبناء المرتبطين بالحساب وتقدمهم الدراسي.',
        'متابعة نتائج الاختبارات والواجبات والتنبيهات الدورية.',
        'توثيق الملاحظات وطلب اجتماعات المتابعة مع المعلم.'
      ]
    }
  ];

  return (
    <div className="hub-landing-page" style={{ maxWidth: '1220px', margin: '0 auto', padding: '8px 0 32px' }}>
      {/* Hero Section */}
      <section className="hub-hero-banner">
        <div className="hub-hero-content">
          <div className="hub-hero-badges-row">
            <span className="hub-pill-badge hub-pill-primary">
              <span>✨</span>
              <span>مدارك • أذكياء الرياضيات — منصة تعليمية رقمية تفاعلية</span>
            </span>
          </div>

          <h1 className="hub-hero-title">
            بيئة تعليمية آمنة ومتكاملة لإتقان الرياضيات بذكاء
          </h1>

          <p className="hub-hero-desc">
            منصة <strong>مدارك (أذكياء الرياضيات)</strong> تجمع بين الدروس المنهجية، السبورة التفاعلية، التصحيح الموجه بالذكاء الاصطناعي، والتحديات التحفيزية، ضمن منظومة صلاحيات محمية تفصل مساحة كل من الطالب والمعلم وولي الأمر بوضوح وأمان.
          </p>

          <div className="hub-hero-cta-group">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate(getDefaultDashboardPath(role))}
                className="btn btn-primary hub-cta-btn-lg"
              >
                <span>🚀</span>
                <span>الانتقال إلى لوحة تحكم ({getRoleNameArabic(role)})</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="btn btn-primary hub-cta-btn-lg"
                >
                  <span>🚀</span>
                  <span>ابدأ التعلم — إنشاء حساب جديد</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="btn btn-secondary hub-cta-btn-lg"
                >
                  <span>🔐</span>
                  <span>تسجيل الدخول</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Clean non-fabricated overview highlights */}
        <div className="hub-hero-stats-card">
          <div className="hub-stat-item">
            <div className="hub-stat-num">4 مراحل</div>
            <div className="hub-stat-label">ابتدائي، متوسط، ثانوي، وتفاضل</div>
          </div>
          <div className="hub-stat-divider" />
          <div className="hub-stat-item">
            <div className="hub-stat-num">AI</div>
            <div className="hub-stat-label">توجيه تربوي تفاعلي للحل</div>
          </div>
          <div className="hub-stat-divider" />
          <div className="hub-stat-item">
            <div className="hub-stat-num">RBAC</div>
            <div className="hub-stat-label">حماية وعزل كامل لبيانات كل دور</div>
          </div>
        </div>
      </section>

      {/* Core Educational Features */}
      <section id="features" className="hub-section">
        <div className="hub-section-header">
          <div>
            <div className="hub-section-pretitle">إمكانات المنصة</div>
            <h2 className="hub-section-title">مميزات تعليمية مصممة لرفع الفهم والإتقان</h2>
          </div>
          <p className="hub-section-subtitle">
            أدوات عملية تدعم الفهم الرياضي الحقيقي دون حشو أو تعقيد
          </p>
        </div>

        <div className="hub-features-grid">
          {features.map((feat, idx) => (
            <div key={idx} className="hub-feature-card">
              <div className="hub-feature-icon">{feat.icon}</div>
              <h3 className="hub-feature-title">{feat.title}</h3>
              <p className="hub-feature-desc">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How Madarek Helps Each Audience */}
      <section id="roles" className="hub-section">
        <div className="hub-section-header">
          <div>
            <div className="hub-section-pretitle">منظومة تعليمية مترابطة</div>
            <h2 className="hub-section-title">كيف تساعد منصة مدارك أطراف العملية التعليمية؟</h2>
          </div>
          <p className="hub-section-subtitle">
            لكل مستخدم بوابته المستقلة وبياناته الخاصة بعد تسجيل الدخول والتحقق من هويته
          </p>
        </div>

        <div className="hub-pillars-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
          {roleGuides.map((guide, idx) => (
            <div
              key={idx}
              className="hub-pillar-card"
              style={{ '--pillar-accent': guide.accent, cursor: 'default' }}
            >
              <div className="hub-pillar-top">
                <div className="hub-pillar-icon-box">
                  <span className="hub-pillar-icon">{guide.icon}</span>
                </div>
                <span className="hub-pillar-badge">{guide.subtitle}</span>
              </div>

              <h3 className="hub-pillar-title">{guide.title}</h3>

              <div className="hub-pillar-features-list" style={{ marginTop: '12px' }}>
                {guide.points.map((pt, pIdx) => (
                  <div key={pIdx} className="hub-pillar-feat-item">
                    <span className="feat-check">✓</span>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final Call To Action */}
      <section className="glass-card" style={{
        padding: '36px 28px',
        textAlign: 'center',
        borderRadius: '26px',
        background: 'var(--hero-bg)',
        border: '1.5px solid var(--border-card)'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '10px' }}>
          جاهز لبدء رحلة التعلّم في مدارك • أذكياء الرياضيات؟
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '640px', margin: '0 auto 24px', lineHeight: 1.8 }}>
          سجّل حسابك الآن للوصول إلى مساحتك المخصصة، أو سجّل دخولك بحسابك المعتمد ليتم توجيهك تلقائياً إلى لوحة التحكم الخاصة بدورك.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate(getDefaultDashboardPath(role))}
              className="btn btn-primary"
              style={{ padding: '12px 26px', fontSize: '14px', borderRadius: '14px' }}
            >
              الانتقال إلى لوحة التحكم ({getRoleNameArabic(role)}) ⬅
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="btn btn-primary"
                style={{ padding: '12px 26px', fontSize: '14px', borderRadius: '14px' }}
              >
                ✨ إنشاء حساب جديد
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="btn btn-secondary"
                style={{ padding: '12px 26px', fontSize: '14px', borderRadius: '14px' }}
              >
                🔐 تسجيل الدخول
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
