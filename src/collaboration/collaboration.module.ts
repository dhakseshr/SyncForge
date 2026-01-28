import { Module } from '@nestjs/common';
import { CollaborationGateway } from './collaboration.gateway';
import { CrdtService } from './crdt.service';
import { RedisPubSubService } from './redis-pubsub.service';
import { DocumentModule } from '../document/document.module';
import { VersionModule } from '../version/version.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DocumentModule, VersionModule, AuthModule],
  providers: [CollaborationGateway, CrdtService, RedisPubSubService],
})
export class CollaborationModule {}
