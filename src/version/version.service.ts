import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentService } from '../document/document.service';

@Injectable()
export class VersionService {
  constructor(
    @InjectRepository(DocumentVersion) private versionRepo: Repository<DocumentVersion>,
    private documentService: DocumentService,
  ) {}

  async save(documentId: string, userId: string, state: Buffer, label?: string): Promise<DocumentVersion> {
    const versionNumber = await this.documentService.incrementVersion(documentId);
    const version = this.versionRepo.create({ documentId, savedById: userId, yState: state, versionNumber, label });
    return this.versionRepo.save(version);
  }

  async findByDocument(documentId: string, user: any): Promise<DocumentVersion[]> {
    await this.documentService.findOne(documentId, user);
    return this.versionRepo.find({
      where: { documentId },
      relations: ['savedBy'],
      order: { versionNumber: 'DESC' },
    });
  }

  async restore(versionId: string, user: any): Promise<DocumentVersion> {
    const version = await this.versionRepo.findOne({ where: { id: versionId } });
    await this.documentService.updateYState(version.documentId, version.yState);
    return version;
  }
}
