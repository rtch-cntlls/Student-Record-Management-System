import { useState, useEffect, useMemo } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import Swal from "sweetalert2";

export function useDisposal(itemsPerPage = 10) {
  const supabase = createBrowserSupabaseClient();
  
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadDisposals = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("disposal_log")
        .select(`
          *,
          inventory ( image )
        `)
        .order("authorized_date", { ascending: false });

      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error("Error reading disposal registry ledger:", err.message);
      Swal.fire("System Error", "Failed to retrieve asset disposal records.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDisposals();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      return (
        log.asset_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.disposal_reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [logs, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  
  const currentLogs = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredLogs.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredLogs, currentPage, itemsPerPage]);

  return {
    currentLogs,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    refreshData: loadDisposals
  };
}