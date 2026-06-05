export interface HashSet {
  md5: string;
  sha1: string;
  sha256: string;
  sha512: string;
}

export interface FileRecord {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  hashes: HashSet;
  integritySeal: string;
  notes?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface VerifyResult {
  recordId: string;
  originalName: string;
  isIntact: boolean;
  storedHash: string;
  computedHash: string;
  verifiedAt: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  count?: number;
  message?: string;
}

export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';
export type VerifyStatus = 'idle' | 'verifying' | 'intact' | 'tampered' | 'error';
