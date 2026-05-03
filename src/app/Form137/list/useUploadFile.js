'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import Tesseract from "tesseract.js"; 
import { createBrowserSupabaseClient } from "@supabase/supabase-js"; 
import Swal from 'sweetalert2';

const supabase = createBrowserSupabaseClient (
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export const useUploadFile = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    validateAndSetFiles(selectedFiles);
  };

  const validateAndSetFiles = (selectedFiles) => {
    setError("");
    if (!selectedFiles || selectedFiles.length === 0) {
      setFiles([]);
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg"];
    const validFiles = [];
    let hasInvalidType = false;
    let hasInvalidSize = false;

    selectedFiles.forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        hasInvalidType = true;
      } else if (file.size > 10 * 1024 * 1024) {
        hasInvalidSize = true;
      } else {
        validFiles.push(file);
      }
    });

    if (hasInvalidType) setError("Some files were skipped: Only PNG/JPG allowed.");
    if (hasInvalidSize) setError("Some files were skipped: Max size 10MB per image.");

    setFiles(validFiles);
  };

  const parseOCRText = (text) => {
    
    const globalSyMatch = text.match(/(\d{4}\s*-\s*\d{4})/);
    const globalYear = globalSyMatch ? globalSyMatch[0].replace(/\s+/g, '') : "N/A";
  
    const lines = text.split('\n').filter(line => line.trim() !== "");
    const records = [];
  
    lines.forEach(line => {

      let cleaned = line.replace(/N\/APendingUpload.*/gi, '')
                        .replace(/Upload File.*/gi, '')
                        .trim();
  
      if (!cleaned || cleaned.length < 5) return;
  
  
      const regex = /^(\d+\.)?\s*(.*?)(?:\s+(\d{4}\s*-\s*\d{4}))?$/i;
      const match = cleaned.match(regex);
  
      if (match) {
        let rawName = match[2].trim();
        
        let name = rawName.replace(/^\d+\s+/, '').trim();
        
        name = name.replace(/0/g, 'O');

        name = name.replace(/[-_]$/, '').trim();
  
        if (/\s[A-Z]$/.test(name)) {
          name = name.replace(/\s([A-Z])$/, '$1');
        }
  
        const lineYear = match[3] ? match[3].replace(/\s+/g, '') : null;
        const finalYear = lineYear || globalYear;

        if (name.length > 3 && !/^\d+$/.test(name)) {
          records.push({
            full_name: name,
            sy_graduated: finalYear,
            status: "Pending"
          });
        }
      }
    });
  
    return records;
  };

  const handleUpload = async (e) => {
    if (e) e.preventDefault();
    if (files.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setUploading(true);
    setError("");

    Swal.fire({
      title: 'Processing Documents',
      text: `Scanning ${files.length} image(s) for student records...`,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {

      const ocrPromises = files.map(async (file) => {
        const { data: { text } } = await Tesseract.recognize(file, 'eng');
        return parseOCRText(text);
      });

      const resultsArray = await Promise.all(ocrPromises);
      
      const finalRecords = resultsArray.flat().map(record => ({
        ...record,
        sy_graduated: record.sy_graduated && record.sy_graduated.trim() !== "" 
          ? record.sy_graduated 
          : "N/A"
      }));
      
      if (finalRecords.length === 0) {
        throw new Error("No student records detected. Please ensure images are clear.");
      }

      const { error: sbError } = await supabase
        .from('student_records') 
        .insert(finalRecords);

      if (sbError) throw sbError;

      await Swal.fire({
        icon: 'success',
        title: 'Import Successful',
        text: `Successfully imported ${finalRecords.length} student records from ${files.length} images!`,
        background: '#ffffff',
        iconColor: '#6366f1',
        confirmButtonText: 'Okay!',
        buttonsStyling: false,
        timer: 4000,
        timerProgressBar: true,
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small',
          confirmButton: 'btn btn-primary rounded-pill px-5 py-2 shadow-sm'
        }
      });

      router.push("/Form137/list");

    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: err.message || "Failed to process files.",
        confirmButtonColor: '#dc3545',
      });
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return { 
    files,     
    setFiles,
    uploading, 
    error, 
    handleFileChange, 
    handleUpload, 
    router 
  };
};