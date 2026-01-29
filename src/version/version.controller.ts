import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { VersionService } from './version.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('versions')
@UseGuards(JwtAuthGuard)
export class VersionController {
  constructor(private versionService: VersionService) {}

  @Get('document/:documentId')
  findByDocument(@Request() req, @Param('documentId') documentId: string) {
    return this.versionService.findByDocument(documentId, req.user);
  }

  @Post(':versionId/restore')
  restore(@Request() req, @Param('versionId') versionId: string) {
    return this.versionService.restore(versionId, req.user);
  }
}
