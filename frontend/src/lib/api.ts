import axios from 'axios';
import type { FileRecord, VerifyResult, ApiResponse } from '@/types';

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 60_000, // 60s for large file uploads
});

// Response interceptor for uniform error handling
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export const api = {
  files: {
    upload(file: File): Promise<ApiResponse<FileRecord>> {
      const form = new FormData();
      form.append('file', file);
      return client
        .post<ApiResponse<FileRecord>>('/files', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((r) => r.data);
    },

    list(): Promise<ApiResponse<FileRecord[]>> {
      return client.get<ApiResponse<FileRecord[]>>('/files').then((r) => r.data);
    },

    getOne(id: string): Promise<ApiResponse<FileRecord>> {
      return client.get<ApiResponse<FileRecord>>(`/files/${id}`).then((r) => r.data);
    },

    verify(id: string): Promise<ApiResponse<VerifyResult>> {
      return client.get<ApiResponse<VerifyResult>>(`/files/${id}/verify`).then((r) => r.data);
    },

    delete(id: string): Promise<void> {
      return client.delete(`/files/${id}`).then(() => undefined);
    },
  },

  hashes: {
    hashText(text: string, algorithm?: string): Promise<ApiResponse<{ hashes?: Record<string, string>; hash?: string; algorithm?: string }>> {
      return client
        .post<ApiResponse<any>>('/hashes/text', { text, algorithm })
        .then((r) => r.data);
    },

    compare(hash1: string, hash2: string): Promise<ApiResponse<{ match: boolean }>> {
      return client
        .post<ApiResponse<{ match: boolean }>>('/hashes/compare', { hash1, hash2 })
        .then((r) => r.data);
    },
  },
};
