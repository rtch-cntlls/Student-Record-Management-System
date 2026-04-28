'use client'

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { createClient } from "@/utils/supabaseClient"; 

export default function EditModal({ itemId, onClose, onRefresh }) {
  const supabase = createClient();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    quantity: 0,
    price: 0,
    unit: '',
    status: 'Available',
    room_location: '',
    assigned_to: '',
    purchase_date: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchItem() {
      setLoading(true);
      try {

        const { data, error } = await supabase
          .from('inventory')
          .select('*')
          .eq('id', itemId)
          .single();

        if (error) throw error;
        if (data) setFormData(data);
        
      } catch (err) {
        console.error("Fetch Error:", err.message);
        Swal.fire("Error", "Could not load item details", "error");
        onClose();
      } finally {
        setLoading(false);
      }
    }
    
    if (itemId) fetchItem();
  }, [itemId, onClose]); 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('inventory')
        .update({
          name: formData.name,
          category: formData.category,
          description: formData.description,
          quantity: parseInt(formData.quantity),
          price: parseFloat(formData.price),
          unit: formData.unit,
          status: formData.status,
          room_location: formData.room_location,
          assigned_to: formData.assigned_to,
          purchase_date: formData.purchase_date,
          updated_at: new Date().toISOString() 
        })
        .eq('id', itemId);

      if (error) throw error;

      Swal.fire({
        title: "Updated!",
        text: "Changes saved successfully",
        icon: "success",
        timer: 1500,
        showConfirmButton: false
      });
      
      onRefresh(); 
      onClose();
    } catch (err) {
      console.error("Update Error:", err.message);
      Swal.fire("Error", err.message || "Failed to update item", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex="-1" style={{ 
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      zIndex: 1050
    }}>
    </div>
  );
}