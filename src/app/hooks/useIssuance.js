import { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import { fetchIssuancesByStatus, processItemReturn } from "../services/issuanceService";

export function useIssuance(itemsPerPage = 10, activeTab = 'active') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const departments = useMemo(() => {
    return ["All", ...new Set(items.map((item) => item.department).filter(Boolean))];
  }, [items]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchIssuancesByStatus(activeTab); 
      setItems(data);
    } catch (err) {
      console.error("Error loading issuance data:", err.message);
      Swal.fire("Error", "Failed to fetch data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]); 

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.borrower_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.inventory?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = selectedDept === "All" || item.department === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [items, searchQuery, selectedDept]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredItems, currentPage, itemsPerPage]);

  const handleReturn = async (id, inventoryId) => {
    const { value: conditionOnReturn, isConfirmed } = await Swal.fire({
      title: "Log Asset Return",
      html: `
        <p class="text-muted small mb-4">Evaluate and select the physical condition of the item being returned:</p>
        <div id="swal-condition-options" class="d-flex flex-column gap-2 text-start mx-auto" style="max-width: 400px;">

          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative active" data-value="Good">
            <input type="radio" name="swal-condition" value="Good" checked class="form-check-input flex-shrink-0 m-0" style="accent-color: #6f42c1;">
            <div>
              <strong class="d-block text-dark small fw-bold">Good Condition</strong>
              <span class="text-muted" style="font-size: 11px;">Normal wear, clean, and ready for immediate reissue.</span>
            </div>
          </label>

          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative" data-value="Damaged">
            <input type="radio" name="swal-condition" value="Damaged" class="form-check-input flex-shrink-0 m-0" style="accent-color: #6f42c1;">
            <div>
              <strong class="d-block text-dark small fw-bold">Damaged / Malfunctioning</strong>
              <span class="text-muted" style="font-size: 11px;">Requires technical inspection, maintenance, or repair.</span>
            </div>
          </label>

          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative" data-value="Lost">
            <input type="radio" name="swal-condition" value="Lost" class="form-check-input flex-shrink-0 m-0" style="accent-color: #d9534f;">
            <div>
              <strong class="d-block text-dark small fw-bold text-danger">Missing / Lost Pieces</strong>
              <span class="text-muted" style="font-size: 11px;">Item or primary accessories were not returned.</span>
            </div>
          </label>
    
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Complete Verification",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#6f42c1",
      cancelButtonColor: "#fff",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border-0 shadow-lg px-3 py-4",
        title: "fw-bold text-dark fs-4 mb-1",
        htmlContainer: "m-0",
        confirmButton: "btn btn-md px-4 py-2 fw-semibold shadow-sm rounded-2",
        cancelButton: "btn btn-md px-4 py-2 text-secondary bg-transparent border-0 rounded-2"
      },
      didOpen: () => {
        const container = document.getElementById('swal-condition-options');
        const options = container.querySelectorAll('.swal-card-option');
        
        options.forEach(option => {
          option.addEventListener('click', function() {
            options.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            const radio = this.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
          });
        });
      },
      preConfirm: () => {
        const selectedRadio = document.querySelector('input[name="swal-condition"]:checked');
        if (!selectedRadio) {
          Swal.showValidationMessage('Please select a condition status to log this asset return');
          return false;
        }
        return selectedRadio.value;
      }
    });

    if (isConfirmed && conditionOnReturn) {
      try {
        await processItemReturn(id, inventoryId, conditionOnReturn);

        Swal.fire({
          icon: "success",
          iconColor: "#22c55e",
          title: "Return Processed",
          html: `The item state has been logged as <strong>${conditionOnReturn}</strong> and updated in inventory logs.`,
          background: "#ffffff",
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: "rounded-4 border-0 shadow-lg",
            title: "fw-bold fs-4 text-dark",
            htmlContainer: "text-secondary mt-2",
          },
        });
        
        loadData();
      } catch (err) {
        console.error("Error returning item:", err.message);
        Swal.fire("Error", "Failed to update record: " + err.message, "error");
      }
    }
  };

  return {
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    selectedDept,
    setSelectedDept,
    departments,
    currentPage,
    setCurrentPage,
    totalPages,
    handleReturn,
    loadData
  };
}