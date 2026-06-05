export interface UploadFileResponse {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  hashes: {
    md5: string;
    sha1: string;
    sha256: string;
    sha512: string;
  };
  integritySeal: string;
  createdAt: string;
}

export interface FileRecordResponse extends UploadFileResponse {
  notes?: string;
  tags: string[];
  updatedAt: string;
}

export interface VerifyFileRequest {
  recordId: string;
}

export interface VerifyFileResponse {
  recordId: string;
  originalName: string;
  isIntact: boolean;
  storedHash: string;
  computedHash: string;
  verifiedAt: string;
}

export interface CompareHashesRequest {
  hash1: string;
  hash2: string;
}

export interface CompareHashesResponse {
  match: boolean;
  hash1: string;
  hash2: string;
  algorithm: string;
}
