import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comments')
@UseGuards(JwtAuthGuard)
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateCommentDto) {
    return this.commentService.create(req.user, dto);
  }

  @Get('document/:documentId')
  findByDocument(@Request() req, @Param('documentId') documentId: string) {
    return this.commentService.findByDocument(documentId, req.user);
  }

  @Patch(':id/resolve')
  resolve(@Request() req, @Param('id') id: string) {
    return this.commentService.resolve(id, req.user);
  }
}
