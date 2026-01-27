import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { DocumentService } from './document.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDocumentDto } from './dto/create-document.dto';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentController {
  constructor(private documentService: DocumentService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateDocumentDto) {
    return this.documentService.create(req.user, dto);
  }

  @Get('workspace/:workspaceId')
  findByWorkspace(@Request() req, @Param('workspaceId') workspaceId: string) {
    return this.documentService.findByWorkspace(workspaceId, req.user);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.documentService.findOne(id, req.user);
  }
}
