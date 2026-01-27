import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { WorkspaceService } from '../workspace/workspace.service';
import { User } from '../auth/entities/user.entity';
import { CreateDocumentDto } from './dto/create-document.dto';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(Document) private docRepo: Repository<Document>,
    private workspaceService: WorkspaceService,
  ) {}

  async create(user: User, dto: CreateDocumentDto): Promise<Document> {
    await this.workspaceService.assertMember(dto.workspaceId, user.id);
    const doc = this.docRepo.create({ title: dto.title, workspaceId: dto.workspaceId, createdById: user.id });
    return this.docRepo.save(doc);
  }

  async findByWorkspace(workspaceId: string, user: User): Promise<Document[]> {
    await this.workspaceService.assertMember(workspaceId, user.id);
    return this.docRepo.find({ where: { workspaceId }, order: { updatedAt: 'DESC' } });
  }

  async findOne(id: string, user: User): Promise<Document> {
    const doc = await this.docRepo.findOne({ where: { id } });
    if (!doc) throw new ForbiddenException('Document not found');
    await this.workspaceService.assertMember(doc.workspaceId, user.id);
    return doc;
  }

  async updateYState(id: string, state: Buffer): Promise<void> {
    await this.docRepo.update(id, { yState: state });
  }

  async incrementVersion(id: string): Promise<number> {
    await this.docRepo.increment({ id }, 'version', 1);
    const doc = await this.docRepo.findOne({ where: { id } });
    return doc.version;
  }
}
