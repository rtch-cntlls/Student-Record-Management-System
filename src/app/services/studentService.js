import { createClient } from '@/utils/supabaseClient';

const supabase = createClient();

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

  async archiveStudent(id) {
    const { error } = await supabase
      .from('student_records')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }
};