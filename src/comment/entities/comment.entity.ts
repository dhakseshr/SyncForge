import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Document } from '../../document/entities/document.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('comments')
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  content: string;

  @Column()
  documentId: string;

  @Column()
  authorId: string;

  @Column({ nullable: true })
  resolvedById: string;

  @Column({ default: false })
  resolved: boolean;

  @Column({ nullable: true, type: 'int' })
  anchorOffset: number;

  @ManyToOne(() => Document, (d) => d.comments)
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'authorId' })
  author: User;

  @CreateDateColumn()
  createdAt: Date;
}
