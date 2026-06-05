import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type HashAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha512';

@Entity('file_records')
export class FileRecord {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'original_name' })
  originalName!: string;

  @Column({ name: 'mime_type' })
  mimeType!: string;

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize!: number;

  @Column({ name: 'stored_path' })
  storedPath!: string;

  @Index()
  @Column({ name: 'sha256_hash', length: 64 })
  sha256Hash!: string;

  @Column({ name: 'sha512_hash', length: 128 })
  sha512Hash!: string;

  @Column({ name: 'sha1_hash', length: 40 })
  sha1Hash!: string;

  @Column({ name: 'md5_hash', length: 32 })
  md5Hash!: string;

  /**
   * The "fingerprint" — combining metadata + hash gives a chain-of-custody
   * record similar to how blockchain links blocks via previous hashes.
   */
  @Column({ name: 'integrity_seal', length: 64 })
  integritySeal!: string;

  @Column({ name: 'tags', type: 'text', array: true, default: '{}' })
  tags!: string[];

  @Column({ name: 'notes', nullable: true, type: 'text' })
  notes?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
