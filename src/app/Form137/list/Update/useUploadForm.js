import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/utils/supabaseClient';
import Swal from 'sweetalert2';

export function useUploadForm() {
  const supabase = createBrowserSupabaseClient ();
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentId = searchParams.get('id');

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");

  useEffect(() => {
    if (studentId) {
      const getStudent = async () => {
        const { data } = await supabase
          .from('student_records')
          .select('full_name')
          .eq('id', studentId)
          .single();
        if (data) setStudentName(data.full_name);
      };
      getStudent();
    }
  }, [studentId, supabase]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) setFile(selectedFile);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !studentId) return;

    setLoading(true);
    try {

      const fileExt = file.name.split('.').pop();
      const fileName = `${studentId}_${Date.now()}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('form137_files')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('form137_files')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('student_records')
        .update({ 
          form_137_url: publicUrl,
          updated_at: new Date().toISOString() 
        })
        .eq('id', studentId);

      if (updateError) throw updateError;

      Swal.fire({
        icon: 'success',
        title: 'Upload Successful',
        text: `Form 137 has been linked to ${studentName}'s profile.`,
        background: '#ffffff',
        iconColor: '#6366f1',
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small'
        }
      });
      router.push('/Form137/list');
      router.refresh();

    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Upload Failed',
            text: err.message || 'Something went wrong while saving the file.',
            confirmButtonText: 'Try Again',
            confirmButtonColor: '#6366f1',
            buttonsStyling: true,
            customClass: {
              popup: 'rounded-4 shadow-sm',
              title: 'fw-bold text-dark',
            },
            backdrop: `rgba(0,0,0,0.1)`
          });
    } finally {
      setLoading(false);
    }
  };

  return { file, loading, handleFileChange, handleUpload, studentName };
}