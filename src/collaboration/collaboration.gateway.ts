import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { CrdtService } from './crdt.service';
import { RedisPubSubService } from './redis-pubsub.service';
import { DocumentService } from '../document/document.service';
import { VersionService } from '../version/version.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class CollaborationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  private socketUser = new Map<string, string>(); // socketId -> userId
  private socketDoc = new Map<string, string>();  // socketId -> docId

  constructor(
    private jwtService: JwtService,
    private crdtService: CrdtService,
    private pubSub: RedisPubSubService,
    private documentService: DocumentService,
    private versionService: VersionService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];
      const payload = this.jwtService.verify(token);
      this.socketUser.set(client.id, payload.sub);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const docId = this.socketDoc.get(client.id);
    if (docId) {
      client.leave(`doc:${docId}`);
      this.socketDoc.delete(client.id);
    }
    this.socketUser.delete(client.id);
  }

  @SubscribeMessage('join-doc')
  async handleJoinDoc(@ConnectedSocket() client: Socket, @MessageBody() data: { docId: string }) {
    const userId = this.socketUser.get(client.id);
    if (!userId) return;

    const { docId } = data;
    client.join(`doc:${docId}`);
    this.socketDoc.set(client.id, docId);

    // Load persisted state from DB and initialize CRDT
    try {
      const doc = await this.documentService.findOne(docId, { id: userId } as any);
      if (doc.yState) {
        this.crdtService.getOrCreate(docId, doc.yState);
      }
      const state = this.crdtService.getState(docId);
      client.emit('doc-state', { docId, state: Array.from(state) });
    } catch {
      client.emit('error', { message: 'Access denied' });
    }

    // Subscribe to Redis channel for cross-instance sync
    const channel = `doc:${docId}`;
    this.pubSub.subscribe(channel, (update) => {
      if (update.socketId !== client.id) {
        client.emit('remote-update', { docId, update: update.data });
      }
    });
  }

  @SubscribeMessage('doc-update')
  async handleDocUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { docId: string; update: number[] },
  ) {
    const userId = this.socketUser.get(client.id);
    if (!userId) return;

    const update = new Uint8Array(data.update);
    const newState = this.crdtService.applyUpdate(data.docId, update);

    // Persist state
    await this.documentService.updateYState(data.docId, Buffer.from(newState));

    // Broadcast to room (optimistic: sender already applied)
    client.to(`doc:${data.docId}`).emit('remote-update', { docId: data.docId, update: Array.from(update) });

    // Publish to Redis for other server instances
    await this.pubSub.publish(`doc:${data.docId}`, { socketId: client.id, data: Array.from(update) });
  }

  @SubscribeMessage('sync-request')
  async handleSyncRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { docId: string; stateVector: number[] },
  ) {
    const diff = this.crdtService.computeDiff(data.docId, new Uint8Array(data.stateVector));
    client.emit('sync-response', { docId: data.docId, diff: Array.from(diff) });
  }

  @SubscribeMessage('save-version')
  async handleSaveVersion(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { docId: string; label?: string },
  ) {
    const userId = this.socketUser.get(client.id);
    if (!userId) return;

    const state = this.crdtService.getState(data.docId);
    const version = await this.versionService.save(data.docId, userId, Buffer.from(state), data.label);
    client.emit('version-saved', { version });
  }
}
