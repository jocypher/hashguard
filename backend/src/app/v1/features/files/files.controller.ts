import { Request, Response } from "express";
import { filesService } from "./files.service";
import { AppError } from "../../../core/errorHandler";

export const filesController = {
  async upload(req: Request, res: Response): Promise<void> {
    if (!req.file) throw new AppError(400, "No file provided.");
    const result = await filesService.uploadAndHash(req.file);
    res.status(201).json({ status: "success", data: result });
  },

  async list(req: Request, res: Response): Promise<void> {
    const records = await filesService.listAll();
    res.json({ status: "success", data: records, count: records.length });
  },

  async getOne(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const record = await filesService.getById(id);
    res.json({ status: "success", data: record });
  },

  async verify(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const result = await filesService.verifyIntegrity(id);
    res.json({ status: "success", data: result });
  },

  async delete(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    await filesService.deleteRecord(id);
    res.status(204).send();
  },

  async findDuplicates(req: Request, res: Response): Promise<void> {
    const { hash } = req.query;
    if (!hash || typeof hash !== "string") {
      throw new AppError(400, 'Query param "hash" (sha256) is required.');
    }
    const duplicates = await filesService.findDuplicates(hash);
    res.json({ status: "success", data: duplicates, count: duplicates.length });
  },
};
