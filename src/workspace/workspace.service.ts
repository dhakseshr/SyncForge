import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Workspace } from './entities/workspace.entity';
import { WorkspaceMember, WorkspaceRole } from './entities/workspace-member.entity';
import { User } from '../auth/entities/user.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { InviteMemberDto } from './dto/invite-member.dto';

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceMember) private memberRepo: Repository<WorkspaceMember>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(user: User, dto: CreateWorkspaceDto): Promise<Workspace> {
    const tenantId = uuidv4();
    const workspace = this.workspaceRepo.create({ ...dto, ownerId: user.id, tenantId });
    await this.workspaceRepo.save(workspace);
    const member = this.memberRepo.create({ workspaceId: workspace.id, userId: user.id, role: WorkspaceRole.OWNER });
    await this.memberRepo.save(member);
    return workspace;
  }

  async findAll(user: User): Promise<Workspace[]> {
    const memberships = await this.memberRepo.find({ where: { userId: user.id }, relations: ['workspace'] });
    return memberships.map((m) => m.workspace);
  }

  async findOne(id: string, user: User): Promise<Workspace> {
    await this.assertMember(id, user.id);
    return this.workspaceRepo.findOne({ where: { id }, relations: ['members', 'members.user'] });
  }

  async invite(workspaceId: string, user: User, dto: InviteMemberDto) {
    await this.assertRole(workspaceId, user.id, [WorkspaceRole.OWNER, WorkspaceRole.EDITOR]);
    const invitee = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!invitee) throw new NotFoundException('User not found');
    const existing = await this.memberRepo.findOne({ where: { workspaceId, userId: invitee.id } });
    if (existing) return existing;
    const member = this.memberRepo.create({ workspaceId, userId: invitee.id, role: dto.role });
    return this.memberRepo.save(member);
  }

  async assertMember(workspaceId: string, userId: string) {
    const member = await this.memberRepo.findOne({ where: { workspaceId, userId } });
    if (!member) throw new ForbiddenException('Not a workspace member');
    return member;
  }

  async assertRole(workspaceId: string, userId: string, roles: WorkspaceRole[]) {
    const member = await this.assertMember(workspaceId, userId);
    if (!roles.includes(member.role)) throw new ForbiddenException('Insufficient permissions');
    return member;
  }
}
