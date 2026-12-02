import { supabase, isSupabaseConfigured } from './supabaseClient';
import { mockQuestionsResult } from '../data/mockData';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isValidUuid = (value) => typeof value === 'string' && UUID_REGEX.test(value);

/**
 * Madarek / Math Smart Database Service (RBAC + RLS Enforced)
 * جميع الاستعلامات تخضع لصلاحيات الجلسة الموثقة في Supabase وRLS.
 */

// 1. حفظ نتيجة اختبار أو تقييم ذكي للطالب المسجل (تحديث الـ XP يتم آلياً على مستوى قاعدة البيانات)
export const saveQuizResult = async (resultData) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(resultData?.studentId)) {
    return {
      success: false,
      error: 'يتطلب حفظ النتائج جلسة طالب موثقة عبر Supabase.'
    };
  }

  try {
    const { data, error } = await supabase
      .from('quiz_results')
      .insert([
        {
          student_id: resultData.studentId,
          exam_title: resultData.examTitle,
          grade: resultData.grade,
          score: resultData.score,
          total_questions: resultData.totalQuestions,
          correct_answers: resultData.correctAnswers,
          earned_xp: resultData.earnedXp,
          duration: resultData.duration,
          ai_feedback: resultData.aiFeedback
        }
      ])
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.error('Error saving quiz result to Supabase:', err);
    return { success: false, error: err.message };
  }
};

// 2. جلب نتائج اختبارات الطالب (مقيد بـ RLS)
export const getStudentQuizResults = async (studentId) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(studentId)) {
    return { success: true, data: [mockQuestionsResult], mode: 'local_preview' };
  }

  try {
    const { data, error } = await supabase
      .from('quiz_results')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (err) {
    console.error('Error fetching quiz results:', err);
    return { success: false, error: err.message, data: [] };
  }
};

// 3. جلب لوحة المتصدرين للمسجلين عبر RPC الآمنة
export const getLeaderboard = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, data: [], error: 'Supabase غير مهيأ' };
  }

  try {
    const { data, error } = await supabase.rpc('get_public_leaderboard');
    if (error) throw error;
    return { success: true, data: Array.isArray(data) ? data : [] };
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    return { success: false, error: err.message, data: [] };
  }
};

// 4. إنشاء غرفة تحدي مباشر للطلاب النشطين فقط
export const createChallengeRoom = async (hostId, topic, grade) => {
  const roomCode = Math.floor(100000 + Math.random() * 900000).toString();

  if (!isSupabaseConfigured || !supabase || !isValidUuid(hostId)) {
    return { success: false, error: 'يتطلب إنشاء غرفة تحدي تسجيل الدخول بحساب طالب نشط.' };
  }

  try {
    const { data, error } = await supabase
      .from('challenge_rooms')
      .insert([
        {
          room_code: roomCode,
          host_id: hostId,
          topic,
          grade,
          status: 'waiting'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, roomCode, data };
  } catch (err) {
    console.error('Error creating challenge room:', err);
    return { success: false, error: err.message };
  }
};

// 5. الاشتراك في تحديثات غرفة التحدي اللحظية
export const subscribeToRoom = (roomCode, onRoomUpdate) => {
  if (!isSupabaseConfigured || !supabase || !roomCode) {
    return () => {};
  }

  const channel = supabase
    .channel(`room_${roomCode}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'challenge_rooms',
        filter: `room_code=eq.${roomCode}`
      },
      (payload) => {
        onRoomUpdate(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};

// 6. الانضمام لغرفة تحدي قائمة
export const joinChallengeRoom = async (roomCode, guestId) => {
  const normalizedCode = roomCode.replace(/^ARENA-/i, '').trim();
  if (!isSupabaseConfigured || !supabase || !isValidUuid(guestId)) {
    return { success: false, error: 'يتطلب الانضمام لغرفة التحدي جلسة طالب موثقة.' };
  }

  try {
    const { data, error } = await supabase
      .from('challenge_rooms')
      .update({ guest_id: guestId, status: 'in_progress' })
      .eq('room_code', normalizedCode)
      .select()
      .single();

    if (error) throw error;
    return { success: true, roomCode: normalizedCode, data };
  } catch (err) {
    console.warn('Could not join challenge room in Supabase:', err.message);
    return { success: false, error: err.message };
  }
};

// 7. تحديث نقاط اللاعب داخل غرفة التحدي الحية
export const updateChallengeRoomScore = async (roomCode, field, score, status = 'in_progress') => {
  const normalizedCode = roomCode.replace(/^ARENA-/i, '').trim();
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase غير مهيأ' };
  }

  try {
    const payload = { [field]: score, status };
    const { error } = await supabase
      .from('challenge_rooms')
      .update(payload)
      .eq('room_code', normalizedCode);

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.warn('Could not sync room score:', err.message);
    return { success: false, error: err.message };
  }
};

// 8. جلب سجلات الاختبارات المسموح بها حسب الدور (RLS يقيّد المعلم بطلابه وولي الأمر بأبنائه والأدمن بالجميع)
export const getAuthorizedQuizResults = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, data: [], error: 'Supabase غير مهيأ' };
  }

  try {
    const { data, error } = await supabase
      .from('quiz_results')
      .select('id, student_id, exam_title, grade, score, earned_xp, created_at, profiles(full_name, grade)')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (err) {
    console.warn('Could not fetch quiz results:', err.message);
    return { success: false, error: err.message, data: [] };
  }
};

// Backwards-compatible alias
export const getAllQuizResults = getAuthorizedQuizResults;

// 9. جلب الأبناء المرتبطين بحساب ولي الأمر فقط (RLS يفرض parent_id = auth.uid())
export const getParentLinkedChildren = async (parentId) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(parentId)) {
    return { success: true, data: [] };
  }

  try {
    const { data, error } = await supabase
      .from('parent_students')
      .select(`
        id,
        relationship,
        student:student_id (
          id, full_name, grade, school, xp, level, streak, accuracy, avatar_url
        )
      `)
      .eq('parent_id', parentId);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (err) {
    console.warn('Error fetching linked children:', err.message);
    return { success: false, error: err.message, data: [] };
  }
};

// 10. جلب الطلاب والفصول المرتبطة بالمعلم فقط
export const getTeacherStudents = async (teacherId) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(teacherId)) {
    return { success: true, data: [] };
  }

  try {
    const { data, error } = await supabase
      .from('teacher_students')
      .select(`
        id,
        class_id,
        student:student_id (
          id, full_name, grade, school, xp, level, streak, accuracy, avatar_url
        )
      `)
      .eq('teacher_id', teacherId);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (err) {
    console.warn('Error fetching teacher students:', err.message);
    return { success: false, error: err.message, data: [] };
  }
};

// 11. عمليات إدارة النظام (مقتصرة على Admin في RLS)
export const getAdminUsersList = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, data: [], error: 'Supabase غير مهيأ' };
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, status, grade, school, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (err) {
    return { success: false, error: err.message, data: [] };
  }
};

export const adminUpdateUserStatus = async (userId, nextStatus) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(userId)) {
    return { success: false, error: 'معرف المستخدم غير صالح' };
  }

  if (!['active', 'pending', 'suspended'].includes(nextStatus)) {
    return { success: false, error: 'حالة حساب غير صالحة' };
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

export const adminLinkParentToStudent = async (parentId, studentId, relationship = 'ولي أمر') => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(parentId) || !isValidUuid(studentId)) {
    return { success: false, error: 'بيانات الربط غير صالحة' };
  }

  try {
    const { data, error } = await supabase
      .from('parent_students')
      .upsert([{ parent_id: parentId, student_id: studentId, relationship }], {
        onConflict: 'parent_id,student_id'
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

export const adminAssignStudentToTeacher = async (teacherId, studentId) => {
  if (!isSupabaseConfigured || !supabase || !isValidUuid(teacherId) || !isValidUuid(studentId)) {
    return { success: false, error: 'بيانات الإسناد غير صالحة' };
  }

  try {
    const { data, error } = await supabase
      .from('teacher_students')
      .upsert([{ teacher_id: teacherId, student_id: studentId }], {
        onConflict: 'teacher_id,student_id'
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
};
