import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Document } from '../../document/entities/document.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('document_versions')
export class DocumentVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  documentId: string;

  @Column()
  savedById: string;

  @Column({ nullable: true })
  label: string;

  @Column({ type: 'bytea' })
  yState: Buffer;

  @Column()
  versionNumber: number;

  @ManyToOne(() => Document, (d) => d.versions)
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'savedById' })
  savedBy: User;

  @CreateDateColumn()
  createdAt: Date;
}
