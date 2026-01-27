import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { WorkspaceMember } from './workspace-member.entity';
import { Document } from '../../document/entities/document.entity';

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  tenantId: string;

  @Column()
  ownerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @OneToMany(() => WorkspaceMember, (m) => m.workspace, { cascade: true })
  members: WorkspaceMember[];

  @OneToMany(() => Document, (d) => d.workspace)
  documents: Document[];

  @CreateDateColumn()
  createdAt: Date;
}
