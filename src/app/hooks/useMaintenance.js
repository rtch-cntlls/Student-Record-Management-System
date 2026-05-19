import { useState, useEffect, useMemo } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import Swal from "sweetalert2";

export function useMaintenance(itemsPerPage = 10, activeTab = 'pending') {
  const supabase = createBrowserSupabaseClient();
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('maintenance')
        .select(`
          *,
          inventory ( name, image, quantity )
        `);

      if (activeTab === 'pending') {
        query = query.in('status', ['Pending Inspection', 'In Repair']);
      } else {
        query = query.in('status', ['Resolved', 'Disposed']);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Critical error reading maintenance data arrays:", err.message);
      Swal.fire("System Error", "Failed to resolve operational workflow sheets.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      return (
        item.inventory?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.issue_description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [items, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredItems, currentPage, itemsPerPage]);

  const handleUpdateStatus = async (logId, currentStatus, inventoryId) => {
    if (currentStatus === 'Pending Inspection') {
      const result = await Swal.fire({
        title: "Initiate Repairs?",
        text: "Flag this asset out of inspection and shift its timeline to 'In Repair' status?",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "Confirm Allocation",
        confirmButtonColor: "#6366f1",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
      });
      
      if (result.isConfirmed) {
        const { error } = await supabase
          .from('maintenance')
          .update({ status: 'In Repair' })
          .eq('id', logId);

        if (!error) {
          Swal.fire({
            icon: 'success',
            title: 'Asset In Repair Shop',
            text: 'The asset timeline has shifted to In Repair status.',
            timer: 2000,
            showConfirmButton: false,
            iconColor: '#22c55e',
            background: '#ffffff',
            customClass: {
              popup: 'rounded border-0 shadow-lg px-3 py-3',
              title: 'fw-bold text-dark fs-6 mb-1',
              htmlContainer: 'text-muted small m-0'
            }
          });
          loadData();
        }
      }
    } 
    
    else if (currentStatus === 'In Repair') {
      const { value: formValues } = await Swal.fire({
        title: "Resolve Asset Repairs",
        html: `
          <p class="text-muted small mb-3">Record maintenance execution parameter metrics:</p>
          <div class="text-start mx-auto">
            <div class="mb-3">
              <label class="form-label fw-bold text-dark mb-1" style="font-size:13px">Repair Details / Action Taken</label>
              <textarea id="swal-action" class="form-control form-control-sm border" rows="3" placeholder="Describe adjustments..."></textarea>
            </div>
            <div>
              <label class="form-label fw-bold text-dark mb-1" style="font-size:13px">Total Repair Expenses (PHP)</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light text-muted border">₱</span>
                <input id="swal-cost" type="number" step="0.01" class="form-control border" placeholder="0.00">
              </div>
            </div>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Authorize & Reissue Asset",
        confirmButtonColor: "#22c55e",
        cancelButtonText: "Cancel",
        reverseButtons: true,
        preConfirm: () => {
          const actionInput = document.getElementById('swal-action').value;
          const costInput = document.getElementById('swal-cost').value;
          
          if (!actionInput) {
            Swal.showValidationMessage('Please write down what mechanical operations were fixed');
            return false;
          }
          return { action: actionInput, cost: parseFloat(costInput) || 0 };
        }
      });

      if (formValues) {
        try {

          const { data: invData, error: fetchError } = await supabase
            .from('inventory')
            .select('quantity')
            .eq('id', inventoryId)
            .single();

          if (fetchError) throw fetchError;

          const { data: maintData, error: maintFetchError } = await supabase
            .from('maintenance')
            .select('quantity_under_repair')
            .eq('id', logId)
            .single();

          if (maintFetchError) throw maintFetchError;

          const maintenanceQty = maintData?.quantity || 1; 
          const originalStockQty = invData?.quantity || 0;
          const calculatedNewStockValue = originalStockQty + maintenanceQty;

          await supabase.from('maintenance').update({
            status: 'Resolved',
            repair_action: formValues.action,
            repair_cost: formValues.cost,
            completion_date: new Date().toISOString()
          }).eq('id', logId);

          await supabase.from('inventory').update({ 
            status: 'Available',
            quantity: calculatedNewStockValue 
          }).eq('id', inventoryId);

          Swal.fire({ 
            icon: "success", 
            title: "Asset Restored", 
            text: `Successfully added ${maintenanceQty} unit(s) back to inventory stock.`,
            timer: 2500, 
            showConfirmButton: false,
            iconColor: '#22c55e',
            background: '#ffffff',
            customClass: {
              popup: 'rounded border-0 shadow-lg px-3 py-3',
              title: 'fw-bold text-dark fs-6 mb-1',
              htmlContainer: 'text-muted small m-0'
            }
          });
          loadData();
        } catch (err) {
          Swal.fire("Action Blocked", err.message, "error");
        }
      }
    }
  };

  const handleDecommissionAsset = async (logId, inventoryId, assetName) => {
    const { value: disposalValues } = await Swal.fire({
      title: "Asset Disposal Audit Log",
      html: `
        <p class="text-muted small mb-4" style="font-size: 12px">Permanently remove this asset from inventory database tracking. Select a classification:</p>
        <div id="swal-disposal-options" class="d-flex flex-column gap-2 text-start mx-auto mb-4" style="max-width: 400px;">
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative active" data-value="Broken Beyond Repair" style="cursor: pointer;">
            <input type="radio" name="swal-disposal-reason" value="Broken Beyond Repair" checked class="form-check-input flex-shrink-0 m-0" style="accent-color: #dc3545;">
            <div>
              <strong class="d-block text-dark small fw-bold">Broken Beyond Repair</strong>
              <span class="text-muted" style="font-size: 11px;">Physical or structural damage rendering the asset completely unusable.</span>
            </div>
          </label>
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative" data-value="Stolen" style="cursor: pointer;">
            <input type="radio" name="swal-disposal-reason" value="Stolen" class="form-check-input flex-shrink-0 m-0" style="accent-color: #dc3545;">
            <div>
              <strong class="d-block text-dark small fw-bold">Missing / Stolen</strong>
              <span class="text-muted" style="font-size: 11px;">Asset cannot be located, unaccounted for, or confirmed stolen.</span>
            </div>
          </label>
        </div>
        <div class="text-start mx-auto" style="max-width: 400px;">
          <label class="form-label fw-bold text-dark mb-1" style="font-size:12px">Audit Trail Remarks / Reason</label>
          <textarea id="swal-disposal-notes" class="form-control form-control-sm border rounded-3 p-2" rows="2" placeholder="Provide details..." style="font-size: 13px;"></textarea>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Confirm Permanent Disposal",
      confirmButtonColor: "#dc3545",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      preConfirm: () => {
        return {
          reason: document.querySelector('input[name="swal-disposal-reason"]:checked').value,
          notes: document.getElementById('swal-disposal-notes').value.trim() || "No comprehensive note attached"
        };
      }
    });

    if (disposalValues) {
      try {
        const { error: disposalTableError } = await supabase
          .from('disposal_log')
          .insert([{
            maintenance_id: logId,
            inventory_id: inventoryId,
            asset_name: assetName || "Unknown Asset",
            disposal_reason: disposalValues.reason,
            remarks: disposalValues.notes
          }]);

        if (disposalTableError) throw disposalTableError;

        await supabase.from('maintenance').update({
          status: 'Disposed',
          repair_action: `[DISPOSAL] Reason: ${disposalValues.reason} | Note: ${disposalValues.notes}`,
          completion_date: new Date().toISOString()
        }).eq('id', logId);

        await supabase.from('inventory').update({ status: 'Disposed' }).eq('id', inventoryId);

        Swal.fire({ icon: "warning", title: "Asset Write-off Completed", text: "Logged permanently in disposal history.", timer: 2000, showConfirmButton: false });
        loadData();
      } catch (err) {
        Swal.fire("System Fail", "Failed to clear asset line item: " + err.message, "error");
      }
    }
  };

  return {
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    handleUpdateStatus,
    handleDecommissionAsset,
    loadData
  };
}