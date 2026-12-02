import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import {
  getAdminUsersList,
  adminUpdateUserStatus,
  adminLinkParentToStudent,
  adminAssignStudentToTeacher
} from '../services/dbService';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isLiveBackend } = useAuth();
  const { showToast } = useApp();

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [roleFilter, setRoleFilter] = useState('all');

  // Linking forms
  const [selectedParentId, setSelectedParentId] = useState('');
  const [selectedStudentForParent, setSelectedStudentForParent] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedStudentForTeacher, setSelectedStudentForTeacher] = useState('');

  const loadUsers = useCallback(async () => {
    if (!isLiveBackend) return;
    setLoadingUsers(true);
    const res = await getAdminUsersList();
    setLoadingUsers(false);
    if (res.success) {
      setUsers(res.data || []);
    } else {
      showToast(res.error || 'تعذر جلب قائمة المستخدمين من Supabase', 'danger');
    }
  }, [isLiveBackend, showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleStatusChange = async (targetUserId, nextStatus) => {
    const res = await adminUpdateUserStatus(targetUserId, nextStatus);
    if (res.success) {
      setUsers(prev => prev.map(u => (u.id === targetUserId ? { ...u, status: nextStatus } : u)));
      showToast('تم تحديث حالة الحساب بنجاح.', 'success');
    } else {
      showToast(res.error || 'تعذر تحديث الحالة.', 'danger');
    }
  };

  const handleLinkParent = async (e) => {
    e.preventDefault();
    const res = await adminLinkParentToStudent(selectedParentId, selectedStudentForParent);
    if (res.success) {
      showToast('تم ربط ولي الأمر بالطالب بنجاح.', 'success');
      setSelectedParentId('');
      setSelectedStudentForParent('');
    } else {
      showToast(res.error || 'تعذر تنفيذ الربط.', 'danger');
    }
  };

  const handleAssignTeacher = async (e) => {
    e.preventDefault();
    const res = await adminAssignStudentToTeacher(selectedTeacherId, selectedStudentForTeacher);
    if (res.success) {
      showToast('تم إسناد الطالب إلى المعلم بنجاح.', 'success');
      setSelectedTeacherId('');
      setSelectedStudentForTeacher('');
    } else {
      showToast(res.error || 'تعذر تنفيذ الإسناد.', 'danger');
    }
  };

  const students = users.filter(u => u.role === 'student');
  const teachers = users.filter(u => u.role === 'teacher' || u.role === 'supervisor');
  const parents = users.filter(u => u.role === 'parent');
  const pendingTeachers = teachers.filter(t => t.status === 'pending');

  const filteredUsers = roleFilter === 'all' ? users : users.filter(u => u.role === roleFilter);

  return (
    <div>
      <div className="page-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge badge-primary">إدارة النظام المركزية</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>مرحباً {user?.name}</span>
            </div>
            <h1 className="hero-title">مركز التحكم وإدارة الصلاحيات — مدارك</h1>
            <p className="hero-subtitle">اعتماد حسابات المعلمين، ربط أولياء الأمور بالأبناء، وإدارة السجلات والتقارير العامة</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => navigate('/admin/records')} className="btn btn-primary">
              📋 السجلات المركزية
            </button>
            <button type="button" onClick={() => navigate('/admin/reports')} className="btn btn-secondary">
              📊 التقارير العامة
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '26px' }}>
        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '26px', fontWeight: '900', color: '#0d9488' }}>{users.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>إجمالي المستخدمين</div>
        </div>
        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '26px', fontWeight: '900', color: '#f97316' }}>{students.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>حسابات الطلاب</div>
        </div>
        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '26px', fontWeight: '900', color: '#10b981' }}>{teachers.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>حسابات المعلمين ({pendingTeachers.length} بانتظار الاعتماد)</div>
        </div>
        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '26px', fontWeight: '900', color: '#0284c7' }}>{parents.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>حسابات أولياء الأمور</div>
        </div>
      </div>

      {/* Linking Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '26px' }}>
        <form onSubmit={handleLinkParent} className="glass-card" style={{ padding: '22px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '12px' }}>
            👨‍👩‍👧 ربط ولي أمر بطالب
          </h2>
          <div className="form-group">
            <label className="form-label">اختر ولي الأمر:</label>
            <select required value={selectedParentId} onChange={(e) => setSelectedParentId(e.target.value)} className="form-select">
              <option value="">-- اختر ولي أمر --</option>
              {parents.map(p => <option key={p.id} value={p.id}>{p.full_name} ({p.email})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">اختر الطالب (الابن):</label>
            <select required value={selectedStudentForParent} onChange={(e) => setSelectedStudentForParent(e.target.value)} className="form-select">
              <option value="">-- اختر طالب --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.full_name} ({s.grade})</option>)}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>حفظ الربط العائلي</button>
        </form>

        <form onSubmit={handleAssignTeacher} className="glass-card" style={{ padding: '22px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-heading)', marginBottom: '12px' }}>
            👨‍🏫 إسناد طالب إلى معلم
          </h2>
          <div className="form-group">
            <label className="form-label">اختر المعلم المعتمد:</label>
            <select required value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)} className="form-select">
              <option value="">-- اختر معلم --</option>
              {teachers.filter(t => t.status === 'active').map(t => (
                <option key={t.id} value={t.id}>{t.full_name} ({t.email})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">اختر الطالب:</label>
            <select required value={selectedStudentForTeacher} onChange={(e) => setSelectedStudentForTeacher(e.target.value)} className="form-select">
              <option value="">-- اختر طالب --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.full_name} ({s.grade})</option>)}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>إسناد الطالب للمعلم</button>
        </form>
      </div>

      {/* Users & Approvals Table */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)' }}>
            إدارة الحسابات واعتماد المعلمين
          </h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'الكل' },
              { id: 'student', label: 'الطلاب' },
              { id: 'teacher', label: 'المعلمون' },
              { id: 'parent', label: 'أولياء الأمور' },
              { id: 'admin', label: 'الإدارة' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`btn ${roleFilter === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '12px' }}
              >
                {tab.label}
              </button>
            ))}
            <button type="button" onClick={loadUsers} className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '12px' }}>
              🔄 تحديث
            </button>
          </div>
        </div>

        <div className="table-responsive" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-card)', textAlign: 'right' }}>
                <th style={{ padding: '10px' }}>الاسم</th>
                <th style={{ padding: '10px' }}>البريد</th>
                <th style={{ padding: '10px' }}>الدور</th>
                <th style={{ padding: '10px' }}>الحالة</th>
                <th style={{ padding: '10px' }}>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {loadingUsers ? (
                <tr>
                  <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    جاري تحميل الحسابات...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    لا توجد حسابات مطابقة في قاعدة البيانات حتى الآن.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-card)' }}>
                    <td style={{ padding: '10px', fontWeight: '700' }}>{u.full_name}</td>
                    <td style={{ padding: '10px', direction: 'ltr', textAlign: 'right' }}>{u.email}</td>
                    <td style={{ padding: '10px' }}>{u.role}</td>
                    <td style={{ padding: '10px' }}>
                      <span className={`badge ${u.status === 'active' ? 'badge-success' : u.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {u.status === 'active' ? 'مفعل' : u.status === 'pending' ? 'قيد المراجعة' : 'موقوف'}
                      </span>
                    </td>
                    <td style={{ padding: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {u.status !== 'active' && (
                        <button type="button" onClick={() => handleStatusChange(u.id, 'active')} className="btn btn-success" style={{ padding: '4px 10px', fontSize: '11px' }}>
                          تفعيل
                        </button>
                      )}
                      {u.status === 'active' && u.id !== user?.id && (
                        <button type="button" onClick={() => handleStatusChange(u.id, 'suspended')} className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '11px' }}>
                          إيقاف
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
