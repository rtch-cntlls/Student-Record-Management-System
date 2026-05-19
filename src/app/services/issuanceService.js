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
      quantity_issued,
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

export const processItemReturn = async (issuanceId, inventoryId, conditionOnReturn, totalIssued, goodQty, problemQty) => {
  const returnDate = new Date().toISOString();

  const displayCondition = problemQty > 0 
    ? `${conditionOnReturn} (Good: ${goodQty}, Broken: ${problemQty})` 
    : conditionOnReturn;

  const { error: issuanceError } = await supabase
    .from("issuance")
    .update({ 
      status: "Returned",
      condition_on_return: displayCondition,
      return_date: returnDate
    })
    .eq("id", issuanceId);

  if (issuanceError) throw issuanceError;

  if (goodQty > 0) {
    const { error: rpcError } = await supabase.rpc("increment_inventory_stock", { 
      row_id: inventoryId, 
      quantity_to_add: Number(goodQty) 
    });
    if (rpcError) throw rpcError;
  }

  if (conditionOnReturn === "Damaged" && problemQty > 0) {
    const { error: maintenanceError } = await supabase
      .from("maintenance")
      .insert([{
        inventory_id: inventoryId,
        issuance_id: issuanceId,
        issue_description: `${problemQty} items marked as damaged upon return transaction.`,
        status: "Pending Inspection",
        scheduled_date: returnDate,
        quantity_under_repair: Number(problemQty)
      }]);

    if (maintenanceError) throw maintenanceError;
  }
  
  return true;
};