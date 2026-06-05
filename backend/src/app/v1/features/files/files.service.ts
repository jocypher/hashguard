import crypto from "crypto";
import fs, { read } from "fs";
import path, { resolve } from "path";
import { AppDataSource } from "../../../../db/data-source";
import { FileRecord } from "../../../../db/entities/FileRecord";
import { AppError } from "../../../core/errorHandler";
import type {
  FileRecordResponse,
  UploadFileResponse,
  VerifyFileResponse,
} from "./files.dto";
import { SupportedAlgorithm } from "../hashes/hashes.service";

/**
 * Compute a hash of a file using Node's built-in crypto module.
 *
 * WHY CRYPTO HASHES MATTER FOR BLOCKCHAIN:
 * Blockchain nodes store a "hash of the previous block" inside each new block.
 * This creates a tamper-evident chain — changing any old block invalidates every
 * subsequent hash. Here we do the same concept for files: once stored, the hash
 * IS the truth. Any change to the file produces a completely different hash.
 *
 * SHA-256 is Bitcoin's proof-of-work algorithm.
 * SHA-512 is used in many certificate authorities and TLS handshakes.
 * MD5/SHA-1 are legacy — shown here for comparison, NOT for security.
 */
// async function hashFile(filePath: string, algorithm: string): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const hash = crypto.createHash(algorithm);
//     const stream = fs.createReadStream(filePath);
//     stream.on('data', (chunk) => hash.update(chunk));
//     stream.on('end', () => resolve(hash.digest('hex')));
//     stream.on('error', reject);
//   });
// }

// first create a hashFile this helps with upload function .
async function hashFile(
  filePath: string,
  algorithm: SupportedAlgorithm,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash(algorithm);
    const readStream = fs.createReadStream(filePath);
    readStream.on("data", (chunk) => hash.update(chunk));
    readStream.on("end", () => resolve(hash.digest("hex")));
    readStream.on("error", reject);
  });
}

/**
 * The "integrity seal" is a second-level hash that chains file metadata
 * into the fingerprint — similar to how a Merkle tree hashes pairs of
 * transaction hashes together. This binds the filename + size + sha256
 * into a single short proof.
 */
function createIntegritySeal(
  originalName: string,
  fileSize: number,
  sha256Hash: string,
): string {
  return crypto
    .createHash("sha256")
    .update(`${originalName}:${fileSize}:${sha256Hash}`)
    .digest("hex");
}

function toResponse(record: FileRecord): FileRecordResponse {
  return {
    id: record.id,
    originalName: record.originalName,
    mimeType: record.mimeType,
    fileSize: Number(record.fileSize),
    hashes: {
      md5: record.md5Hash,
      sha1: record.sha1Hash,
      sha256: record.sha256Hash,
      sha512: record.sha512Hash,
    },
    integritySeal: record.integritySeal,
    notes: record.notes,
    tags: record.tags,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export class FilesService {
  private get repo() {
    return AppDataSource.getRepository(FileRecord);
  }

  async uploadAndHash(file: Express.Multer.File): Promise<UploadFileResponse> {
    const filePath = file.path;

    // Compute all hashes in parallel — each is independent
    const [md5, sha1, sha256, sha512] = await Promise.all([
      hashFile(filePath, "md5"),
      hashFile(filePath, "sha1"),
      hashFile(filePath, "sha256"),
      hashFile(filePath, "sha512"),
    ]);

    const integritySeal = createIntegritySeal(
      file.originalname,
      file.size,
      sha256,
    );

    const record = this.repo.create({
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      storedPath: filePath,
      md5Hash: md5,
      sha1Hash: sha1,
      sha256Hash: sha256,
      sha512Hash: sha512,
      integritySeal,
      tags: [],
    });

    const saved = await this.repo.save(record);
    return toResponse(saved);
  }

  async listAll(): Promise<FileRecordResponse[]> {
    const records = await this.repo.find({
      order: { createdAt: "DESC" },
    });
    return records.map(toResponse);
  }

  async getById(id: string): Promise<FileRecordResponse> {
    const record = await this.repo.findOneBy({ id });
    if (!record) throw new AppError(404, `File record ${id} not found.`);
    return toResponse(record);
  }

  /**
   * Re-hash the stored file and compare against the recorded hash.
   * If they differ → the file was tampered with or corrupted.
   * This is exactly how blockchain nodes validate transaction data.
   */
  async verifyIntegrity(id: string): Promise<VerifyFileResponse> {
    const record = await this.repo.findOneBy({ id });
    if (!record) throw new AppError(404, `File record ${id} not found.`);

    if (!fs.existsSync(record.storedPath)) {
      throw new AppError(
        404,
        "Physical file not found on disk — it may have been deleted.",
      );
    }

    const computedHash = await hashFile(record.storedPath, "sha256");
    const isIntact = computedHash === record.sha256Hash;

    return {
      recordId: record.id,
      originalName: record.originalName,
      isIntact,
      storedHash: record.sha256Hash,
      computedHash,
      verifiedAt: new Date().toISOString(),
    };
  }

  async deleteRecord(id: string): Promise<void> {
    const record = await this.repo.findOneBy({ id });
    if (!record) throw new AppError(404, `File record ${id} not found.`);

    // Remove physical file
    if (fs.existsSync(record.storedPath)) {
      fs.unlinkSync(record.storedPath);
    }

    await this.repo.remove(record);
  }

  /**
   * Look up any existing records that share the same sha256 hash.
   * This detects duplicate files — same content, different names.
   * Useful for deduplication, just like BitTorrent's piece hashing.
   */
  async findDuplicates(sha256Hash: string): Promise<FileRecordResponse[]> {
    const records = await this.repo.findBy({ sha256Hash });
    return records.map(toResponse);
  }
}

export const filesService = new FilesService();
