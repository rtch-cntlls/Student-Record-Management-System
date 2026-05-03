'use client'

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { studentService } from '../../services/studentService';
import { createBrowserSupabaseClient } from '@/utils/supabaseClient';

export function useStudentList() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient ();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSY, setSelectedSY] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const handleEditClick = (student) => {
    setEditingStudent(student);
    setIsEditModalOpen(true);
  };

  const handleStatusChange = async (student) => {
    const isAlreadyReleased = student.status === "Released";
  
    const result = await Swal.fire({
      title: isAlreadyReleased ? "Re-issue Document?" : "Confirm Release",
      text: isAlreadyReleased 
        ? `Form 137 for ${student.full_name} was already released. Do you want to create a new release log?`
        : `Are you sure you want to mark ${student.full_name}'s Form 137 as "Released"?`,
      icon: isAlreadyReleased ? "warning" : "question",
      iconColor: "#6366f1",
      showCancelButton: true,
      confirmButtonText: isAlreadyReleased ? "Yes, Re-issue" : "Yes, Release Record",
      cancelButtonText: "Cancel",
      background: "#ffffff",
      buttonsStyling: false, 
      customClass: {
        popup: "rounded-4 border-0 shadow-lg",
        title: "fw-bold fs-5 text-dark",
        htmlContainer: "text-muted small",
        confirmButton: "btn btn-primary rounded-pill px-4 py-2 mx-2 shadow-sm",
        cancelButton: "btn btn-light rounded-pill px-4 py-2 mx-2 border"
      },
      reverseButtons: true, 
    });
  
    if (!result.isConfirmed) return;
  
    try {
      const now = new Date().toISOString();
  
      const updateRequest = supabase
        .from('student_records')
        .update({ 
          status: "Released",
          updated_at: now 
        })
        .eq('id', student.id);
  
      const logRequest = supabase
        .from('released_logs')
        .insert([
          { 
            student_id: student.id, 
            student_name: student.full_name,
            released_at: now,
            action_type: isAlreadyReleased ? 'Re-issue' : 'Initial Release'
          }
        ]);

      const [updateRes, logRes] = await Promise.all([updateRequest, logRequest]);
  
      if (updateRes.error) throw updateRes.error;
      if (logRes.error) throw logRes.error;
  
      setStudents(prev =>
        prev.map(s => s.id === student.id ? { ...s, status: "Released", updated_at: now } : s)
      );
  
      Swal.fire({
        icon: 'success',
        title: isAlreadyReleased ? 'Document Re-issued' : 'Document Released',
        text: `Action logged and record updated for ${student.full_name}.`,
        background: '#ffffff',
        iconColor: '#6366f1',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small'
        }
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: error.message || 'We encountered an issue processing this request.',
        background: '#ffffff',
        confirmButtonText: 'Understood',
        confirmButtonColor: '#6366f1',
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5 text-dark',
          htmlContainer: 'text-muted small',
          confirmButton: 'rounded-pill px-4'
        }
      });
    }
  };
  
  const uniqueSY = useMemo(() => {
    const years = students.map(s => s.sy_graduated).filter(y => y);
    return [...new Set(years)].sort((a, b) => b.localeCompare(a));
  }, [students]);

  const filteredAndSortedStudents = useMemo(() => {
    return [...students]
      .filter(student => {
        const fullName = (student.full_name || "").toLowerCase();
        const matchesSearch = fullName.includes(searchTerm.toLowerCase());
        const matchesSY = selectedSY === "" || student.sy_graduated === selectedSY;

        return matchesSearch && matchesSY;
      })
      .sort((a, b) => {
        const nameA = (a.full_name || "").toLowerCase();
        const nameB = (b.full_name || "").toLowerCase();
        return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      });
  }, [students, searchTerm, selectedSY, sortOrder]);

  const { currentRecords, totalPages } = useMemo(() => {
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
    return {
      currentRecords: filteredAndSortedStudents.slice(indexOfFirstRecord, indexOfLastRecord),
      totalPages: Math.ceil(filteredAndSortedStudents.length / recordsPerPage)
    };
  }, [filteredAndSortedStudents, currentPage]);

    useEffect(() => {
      setCurrentPage(1);
    }, [searchTerm, selectedSY]);


    useEffect(() => {
      const loadStudents = async () => {
        setLoading(true);
        try {
          const data = await studentService.fetchStudents(searchTerm);
          setStudents(data);
        } catch (error) {a

          console.error("Failed to load records:", error); 

          setStudents([]); 
        } finally {
          setLoading(false);
        }
      };
      loadStudents();
    }, [searchTerm]);

  const handleView = (url) => {
    if (!url) {
      Swal.fire({
        icon: 'warning',
        title: 'No File Selected',
        text: 'Please choose a document to upload before clicking save.',
        background: '#ffffff',
        iconColor: '#f59e0b',
        confirmButtonText: 'Got it',
        confirmButtonColor: '#6366f1',
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5 text-dark',
          htmlContainer: 'text-muted small',
          confirmButton: 'rounded-pill px-4'
        }
      });
      return;
    }
    setSelectedDoc(url);
    setShowModal(true);
  };

  const handlePrint = async (student) => {
    const fileUrl = student.form_137_url;
    if (!fileUrl) {
      Swal.fire({
        icon: 'warning',
        title: 'No File Selected',
        text: 'Please choose a document to upload before clicking save.',
        background: '#ffffff',
        iconColor: '#f59e0b',
        confirmButtonText: 'Got it',
        confirmButtonColor: '#6366f1',
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5 text-dark',
          htmlContainer: 'text-muted small',
          confirmButton: 'rounded-pill px-4'
        }
      });
      return;
    }
    const isPdf = fileUrl.toLowerCase().endsWith('.pdf');
    try {
      if (isPdf) {
        const printWindow = window.open(fileUrl, '_blank');
        if (printWindow) printWindow.onload = () => printWindow.print();
      } else {
        const response = await fetch(fileUrl);
        const blob = await response.blob();
        const localUrl = URL.createObjectURL(blob);
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
        const printerDoc = iframe.contentWindow.document;
        printerDoc.open();
        printerDoc.write(`<html><body onload="window.print(); window.close();"><img src="${localUrl}" style="width:100%"/></body></html>`);
        printerDoc.close();
      }
    } catch (err) {
      Swal.fire({ title: "Print Error", icon: "error" });
    }
  };

  const handleArchive = async (id) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'You are about to archive this student record.',
      background: '#ffffff',
      iconColor: '#f59e0b',
      showCancelButton: true,
      confirmButtonText: 'Yes, archive it!',
      cancelButtonText: 'Cancel',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small',
        confirmButton: 'btn btn-danger rounded-pill px-4 py-2 shadow-sm me-2',
        cancelButton: 'btn btn-light rounded-pill px-4 py-2'
      }
    });

    if (result.isConfirmed) {
      try {
        await studentService.archiveStudent(id);
        setStudents(prev => prev.filter(s => s.id !== id));
        Swal.fire({
          icon: 'success',
          title: 'Archived!',
          text: 'The student record has been moved to archives.',
          background: '#ffffff',
          iconColor: '#6366f1',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: 'rounded-4 border-0 shadow-lg',
            title: 'fw-bold fs-5',
            htmlContainer: 'text-muted small'
          }
        });
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Oops! Something went wrong',
          text: error.message || 'An unexpected error occurred.',
          background: '#ffffff',
          iconColor: '#ef4444',
          confirmButtonText: 'Close',
          buttonsStyling: false,
          customClass: {
            popup: 'rounded-4 border-0 shadow-lg',
            title: 'fw-bold fs-5',
            htmlContainer: 'text-muted small',
            confirmButton: 'btn btn-dark rounded-pill px-5 py-2 shadow-sm'
          }
        });
      }
    }
  };

  return {
    router, loading, searchTerm, setSearchTerm, selectedSY, setSelectedSY,
    showModal, setShowModal, selectedDoc, sortOrder, setSortOrder,
    currentPage, setCurrentPage, uniqueSY, currentRecords, totalPages,
    totalCount: filteredAndSortedStudents.length,
    handleStatusChange, handleView, handlePrint, handleArchive,
    isEditModalOpen,
    setIsEditModalOpen,
    editingStudent,
    handleEditClick,
  };
}