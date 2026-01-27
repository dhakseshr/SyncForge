import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { InviteMemberDto } from './dto/invite-member.dto';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateWorkspaceDto) {
    return this.workspaceService.create(req.user, dto);
  }

  @Get()
  findAll(@Request() req) {
    return this.workspaceService.findAll(req.user);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.workspaceService.findOne(id, req.user);
  }

  @Post(':id/invite')
  invite(@Request() req, @Param('id') id: string, @Body() dto: InviteMemberDto) {
    return this.workspaceService.invite(id, req.user, dto);
  }
}
