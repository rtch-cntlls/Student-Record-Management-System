import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

export const fetchIssuancesByStatus = async (statusType) => {
  let query = supabase
    .from("issuance")
    .select(`
      id, 
      inventory_id,
      borrower_name, 
      department, 
      issue_date, 
      due_date, 
      status,
      return_date,
      condition_on_return,
      inventory ( name, image )
    `);

  if (statusType === 'history') {
    query = query.eq("status", "Returned").order("return_date", { ascending: false });
  } else {
    query = query.eq("status", "Issued").order("due_date", { ascending: true });
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

export const processItemReturn = async (issuanceId, inventoryId, conditionOnReturn = "Good") => {
  const returnDate = new Date().toISOString();

  const { error: issuanceError } = await supabase
    .from("issuance")
    .update({ 
      status: "Returned",
      condition_on_return: conditionOnReturn,
      return_date: returnDate
    })
    .eq("id", issuanceId);

  if (issuanceError) throw issuanceError;

  let nextInventoryStatus = "Available";
  
  if (conditionOnReturn === "Damaged") {
    nextInventoryStatus = "Under Maintenance";
  } else if (conditionOnReturn === "Lost") {
    nextInventoryStatus = "Lost";
  }

  const { error: inventoryError } = await supabase
    .from("inventory")
    .update({ status: nextInventoryStatus })
    .eq("id", inventoryId);

  if (inventoryError) throw inventoryError;

  if (conditionOnReturn === "Damaged") {
    const { error: maintenanceError } = await supabase
      .from("maintenance")
      .insert([
        {
          inventory_id: inventoryId,
          issuance_id: issuanceId,
          issue_description: "Condition damaged upon returned.",
          status: "Pending Inspection",
          scheduled_date: returnDate
        }
      ]);

    if (maintenanceError) {
      console.error("Warning: Return processed, but failed to write maintenance log:", maintenanceError.message);
    }
  }

  return true;
};