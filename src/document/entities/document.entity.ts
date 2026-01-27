import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Workspace } from '../../workspace/entities/workspace.entity';
import { User } from '../../auth/entities/user.entity';
import { Comment } from '../../comment/entities/comment.entity';
import { DocumentVersion } from '../../version/entities/document-version.entity';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'bytea', nullable: true })
  yState: Buffer;

  @Column({ default: 0 })
  version: number;

  @Column()
  workspaceId: string;

  @Column()
  createdById: string;

  @ManyToOne(() => Workspace, (w) => w.documents)
  @JoinColumn({ name: 'workspaceId' })
  workspace: Workspace;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @OneToMany(() => Comment, (c) => c.document)
  comments: Comment[];

  @OneToMany(() => DocumentVersion, (v) => v.document)
  versions: DocumentVersion[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
