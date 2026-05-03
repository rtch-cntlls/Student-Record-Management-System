import { createBrowserSupabaseClient } from '@/utils/supabaseClient';

const supabase = createBrowserSupabaseClient();

export const studentService = {

  async fetchStudents(searchTerm = "") {
    let query = supabase.from('student_records').select('*');
    if (searchTerm) {
      query = query.ilike('full_name', `%${searchTerm}%`);
    }
    query = query.order('full_name', { ascending: true });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async fetchArchivedStudents() {
    const { data, error } = await supabase
      .from('archived_student_records')
      .select('*')
      .order('archived_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async archiveStudent(id) {
    const { data: student, error: fetchError } = await supabase
      .from('student_records')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const { error: insertError } = await supabase
      .from('archived_student_records')
      .insert([{
        full_name: student.full_name,
        sy_graduated: student.sy_graduated,
        form_137_url: student.form_137_url,
        status: 'Archived',
        original_id: student.id
      }]);

    if (insertError) throw insertError;

    const { error: deleteError } = await supabase
      .from('student_records')
      .delete()
      .eq('id', id);
    
    if (deleteError) throw deleteError;
    return true;
  },

  async restoreStudent(id) {

    const { data: student, error: fetchError } = await supabase
      .from('archived_student_records')
      .select('*') 
      .eq('id', id)
      .single();
  
    if (fetchError || !student) throw new Error("Record not found.");
  
    const { error: insertError } = await supabase
      .from('student_records')
      .insert([{
        full_name: student.full_name,
        sy_graduated: student.sy_graduated,
        form_137_url: student.form_137_url,
        status: 'Pending',
        uploaded_at: student.uploaded_at 
      }]);
  
    if (insertError) throw new Error("Failed to restore record.");
  
    await supabase.from('archived_student_records').delete().eq('id', id);
  
    return true;
  }
};