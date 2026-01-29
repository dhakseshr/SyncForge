import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { User } from '../auth/entities/user.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { DocumentService } from '../document/document.service';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment) private commentRepo: Repository<Comment>,
    private documentService: DocumentService,
  ) {}

  async create(user: User, dto: CreateCommentDto): Promise<Comment> {
    await this.documentService.findOne(dto.documentId, user);
    const comment = this.commentRepo.create({ ...dto, authorId: user.id });
    return this.commentRepo.save(comment);
  }

  async findByDocument(documentId: string, user: User): Promise<Comment[]> {
    await this.documentService.findOne(documentId, user);
    return this.commentRepo.find({
      where: { documentId },
      relations: ['author'],
      order: { createdAt: 'ASC' },
    });
  }

  async resolve(id: string, user: User): Promise<Comment> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) throw new ForbiddenException('Comment not found');
    await this.documentService.findOne(comment.documentId, user);
    comment.resolved = true;
    comment.resolvedById = user.id;
    return this.commentRepo.save(comment);
  }
}
