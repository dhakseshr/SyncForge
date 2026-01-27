import { IsEmail, IsEnum } from 'class-validator';
import { WorkspaceRole } from '../entities/workspace-member.entity';

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(WorkspaceRole)
  role: WorkspaceRole;
}
