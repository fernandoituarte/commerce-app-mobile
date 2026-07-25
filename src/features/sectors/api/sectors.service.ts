import { SECTOR_ENDPOINTS } from "./endpoints";
import { apiClient } from "@/core/api/client";
import { logger } from "@/core/config/logger";
import type {
  CreateSectorDto,
  Sector,
  SectorsFilters,
  SectorsResponse,
  UpdateSectorDto,
} from "../types";

// ─── Sectors Service ───────────────────────────────────────────────

export const sectorsService = {
  async getSectors(params: SectorsFilters): Promise<SectorsResponse> {
    logger.log("SECTORS", "Fetch sectors - started");
    const res = await apiClient.get<SectorsResponse>(SECTOR_ENDPOINTS.FIND_ALL, {
      params,
    });
    logger.log("SECTORS", "Fetch sectors - success");
    return res.data;
  },

  async createSector(data: CreateSectorDto): Promise<Sector> {
    logger.log("SECTORS", "Create sector - started");
    const res = await apiClient.post<Sector>(SECTOR_ENDPOINTS.CREATE, data);
    logger.log("SECTORS", "Create sector - success");
    return res.data;
  },

  async updateSector(id: string, data: UpdateSectorDto): Promise<Sector> {
    logger.log("SECTORS", `Update sector ${id} - started`);
    const res = await apiClient.patch<Sector>(SECTOR_ENDPOINTS.UPDATE(id), data);
    logger.log("SECTORS", `Update sector ${id} - success`);
    return res.data;
  },

  async softDeleteSector(id: string): Promise<Sector> {
    logger.log("SECTORS", `Soft-delete sector ${id} - started`);
    const res = await apiClient.patch<Sector>(SECTOR_ENDPOINTS.SOFT_DELETE(id));
    logger.log("SECTORS", `Soft-delete sector ${id} - success`);
    return res.data;
  },
};
