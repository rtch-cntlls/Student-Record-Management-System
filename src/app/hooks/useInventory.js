import { useState, useEffect, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import { 
  fetchInventoryItems, 
  deleteInventoryItem, 
  bulkDeleteInventoryItems, 
  exportToCSVService, 
  exportToPDFService 
} from "../services/inventoryService";

export function useInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await fetchInventoryItems();
      setItems(data);
    } catch (err) {
      console.error("Failed to load inventory:", err.message);
      Swal.fire("Error", "Could not fetch inventory data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowExportDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = useMemo(() => {
    return ["All", ...new Set(items.map(item => item.category).filter(Boolean))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const lowerQuery = searchQuery.toLowerCase();
    
    return items.filter(item => {
      const matchesSearch = 
        item.name?.toLowerCase().includes(lowerQuery) ||
        item.category?.toLowerCase().includes(lowerQuery) ||
        item.id?.toString().includes(lowerQuery) ||
        (item.suppliers?.name && item.suppliers.name.toLowerCase().includes(lowerQuery));
        
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  const toggleSelectItem = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    );
  };
  
  const toggleSelectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
    }
  };

  const handleCSVExport = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");
    exportToCSVService(filteredItems);
  };

  const handlePDFExport = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");
    exportToPDFService(filteredItems);
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete "${name}". This action cannot be undone!`,
      icon: "warning",
      iconColor: "#dc3545",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      background: "#ffffff",
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small',
        confirmButton: 'btn btn-danger px-4',
        cancelButton: 'btn bg-purple px-4'
      }
    });

    if (result.isConfirmed) {
      try {
        await deleteInventoryItem(id);
        setItems(prev => prev.filter(item => item.id !== id));
        setSelectedItems(prev => prev.filter(itemId => itemId !== id));
        
        Swal.fire({
          icon: 'success',
          title: 'Item Deleted',
          text: `The record for "${name}" has been successfully removed.`,
          background: '#ffffff',
          iconColor: '#6366f1',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: { popup: 'rounded-4 border-0 shadow-lg', title: 'fw-bold fs-5' }
        });
      } catch (err) {
        Swal.fire("Delete Failed", err.message, "error");
      }
    }
  };

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
      title: "Confirm Bulk Deletion",
      html: `You are about to delete <strong>${selectedItems.length}</strong> items. <br/><span class="text-danger small">This action is permanent and cannot be reversed!</span>`,
      icon: "warning",
      iconColor: "#dc3545",
      showCancelButton: true,
      confirmButtonText: "Yes, delete items",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      background: "#ffffff",
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small'
      }
    });
  
    if (result.isConfirmed) {
      try {
        await bulkDeleteInventoryItems(selectedItems);
        setItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
        setSelectedItems([]);
        
        Swal.fire({
          icon: 'success',
          title: 'Items Deleted',
          text: `Successfully removed items from inventory.`,
          background: '#ffffff',
          iconColor: '#6366f1',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: { popup: 'rounded-4 border-0 shadow-lg' }
        });
      } catch (err) {
        Swal.fire("Action Failed", err.message, "error");
      }
    }
  };

  return {
    filteredItems,
    loading,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    selectedItems,
    showExportDropdown,
    setShowExportDropdown,
    dropdownRef,
    selectedId,
    setSelectedId,
    viewId,
    setViewId,
    toggleSelectItem,
    toggleSelectAll,
    handleCSVExport,
    handlePDFExport,
    handleDelete,
    handleBulkDelete,
    refreshData: loadInventory
  };
}