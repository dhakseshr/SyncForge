import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VersionService } from './version.service';
import { VersionController } from './version.controller';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentModule } from '../document/document.module';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentVersion]), DocumentModule],
  providers: [VersionService],
  controllers: [VersionController],
  exports: [VersionService],
})
export class VersionModule {}
