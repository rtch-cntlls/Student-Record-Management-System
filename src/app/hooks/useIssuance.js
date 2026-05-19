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


  const handleReturn = async (id, inventoryId, quantity) => {
    const totalIssued = Number(quantity);
  
    const { value: returnData, isConfirmed } = await Swal.fire({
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
 
        <div id="swal-quantity-modifier" class="mt-4 mx-auto text-start d-none" style="max-width: 400px; border-top: 1px dashed #dee2e6; padding-top: 15px;">
          <p class="text-muted small mb-2 fw-semibold">Specify the quantity distribution (Total Issued: ${totalIssued}):</p>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label" style="font-size: 11px; font-weight: 600;">GOOD QTY</label>
              <input type="number" id="swal-qty-good" class="form-control form-control-sm" min="0" max="${totalIssued}" value="${totalIssued}">
            </div>
            <div class="col-6">
              <label id="swal-variable-label" class="form-label" style="font-size: 11px; font-weight: 600;">DAMAGED QTY</label>
              <input type="number" id="swal-qty-problem" class="form-control form-control-sm" min="0" max="${totalIssued}" value="0">
            </div>
          </div>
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
        const modifierBlock = document.getElementById('swal-quantity-modifier');
        const variableLabel = document.getElementById('swal-variable-label');
        const qtyGoodInput = document.getElementById('swal-qty-good');
        const qtyProblemInput = document.getElementById('swal-qty-problem');
        
        options.forEach(option => {
          option.addEventListener('click', function() {
            options.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
              radio.checked = true;
              const selectedStatus = radio.value;
  
              if (selectedStatus === 'Good') {
                modifierBlock.classList.add('d-none');
                qtyGoodInput.value = totalIssued;
                qtyProblemInput.value = 0;
              } else {
                modifierBlock.classList.remove('d-none');
                qtyGoodInput.value = totalIssued - 1;
                qtyProblemInput.value = 1;
                
                if (selectedStatus === 'Damaged') {
                  variableLabel.textContent = 'DAMAGED QTY';
                  variableLabel.className = 'form-label text-dark';
                } else if (selectedStatus === 'Lost') {
                  variableLabel.textContent = 'LOST QTY';
                  variableLabel.className = 'form-label text-dark';
                }
              }
            }
          });
        });
      },
      preConfirm: () => {
        const selectedRadio = document.querySelector('input[name="swal-condition"]:checked');
        if (!selectedRadio) {
          Swal.showValidationMessage('Please select a condition status to log this asset return');
          return false;
        }
  
        const status = selectedRadio.value;
        const goodQty = parseInt(document.getElementById('swal-qty-good').value) || 0;
        const problemQty = parseInt(document.getElementById('swal-qty-problem').value) || 0;

        if (status !== 'Good') {
          if (goodQty < 0 || problemQty < 0) {
            Swal.showValidationMessage('Quantities cannot be negative numbers');
            return false;
          }
          if (goodQty + problemQty !== totalIssued) {
            Swal.showValidationMessage(`The combined quantities (${goodQty} + ${problemQty}) must equal total items: ${totalIssued}`);
            return false;
          }
          if (problemQty === 0) {
            Swal.showValidationMessage(`You selected ${status}, but the specified ${status} quantity is 0.`);
            return false;
          }
        }
  
        return {
          conditionOnReturn: status,
          goodQuantity: status === 'Good' ? totalIssued : goodQty,
          problemQuantity: status === 'Good' ? 0 : problemQty
        };
      }
    });
  
    if (isConfirmed && returnData) {
      try {
        const { conditionOnReturn, goodQuantity, problemQuantity } = returnData;
  
        await processItemReturn(id, inventoryId, conditionOnReturn, totalIssued, goodQuantity, problemQuantity);
  
        Swal.fire({
          icon: "success",
          iconColor: "#22c55e",
          title: "Return Processed",
          html: conditionOnReturn === 'Good' 
            ? `All <strong>${totalIssued}</strong> items logged safely as <strong>Good</strong>.`
            : `Logged <strong>${goodQuantity} Good</strong> and <strong>${problemQuantity} ${conditionOnReturn}</strong> assets.`,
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