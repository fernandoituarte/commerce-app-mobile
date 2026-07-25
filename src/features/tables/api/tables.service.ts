import { TABLE_ENDPOINTS } from "./endpoints";
import { apiClient } from "@/core/api/client";
import { logger } from "@/core/config/logger";
import type { CreateTableDto, Table, TablePositionUpdate, TablesFilters, TablesResponse, UpdateTableDto } from "../types";

// ─── Tables Service ────────────────────────────────────────────────

export const tablesService = {
  async getTables(params: TablesFilters): Promise<TablesResponse> {
    logger.log("TABLES", "Fetch tables - started");
    const res = await apiClient.get<TablesResponse>(TABLE_ENDPOINTS.FIND_ALL, {
      params,
    });
    logger.log("TABLES", "Fetch tables - success");
    return res.data;
  },

  async createTable(data: CreateTableDto): Promise<Table> {
    logger.log("TABLES", "Create table - started");
    const res = await apiClient.post<Table>(TABLE_ENDPOINTS.CREATE, data);
    logger.log("TABLES", "Create table - success");
    return res.data;
  },

  async updateTable(id: string, data: UpdateTableDto): Promise<Table> {
    logger.log("TABLES", "Update table - started");
    const res = await apiClient.patch<Table>(TABLE_ENDPOINTS.UPDATE_ONE(id), data);
    logger.log("TABLES", "Update table - success");
    return res.data;
  },

  async updateTablePositions(items: TablePositionUpdate[]): Promise<Table[]> {
    logger.log("TABLES", "Update table positions - started");
    const res = await apiClient.patch<Table[]>(
      TABLE_ENDPOINTS.UPDATE_POSITIONS,
      { positions: items },
    );
    logger.log("TABLES", "Update table positions - success");
    return res.data;
  },
};
