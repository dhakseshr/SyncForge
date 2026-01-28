import { Injectable } from '@nestjs/common';
import * as Y from 'yjs';

@Injectable()
export class CrdtService {
  private docs = new Map<string, Y.Doc>();

  getOrCreate(docId: string, initialState?: Buffer): Y.Doc {
    if (!this.docs.has(docId)) {
      const ydoc = new Y.Doc();
      if (initialState && initialState.length > 0) {
        Y.applyUpdate(ydoc, initialState);
      }
      this.docs.set(docId, ydoc);
    }
    return this.docs.get(docId);
  }

  applyUpdate(docId: string, update: Uint8Array): Uint8Array {
    const ydoc = this.getOrCreate(docId);
    Y.applyUpdate(ydoc, update);
    return Y.encodeStateAsUpdate(ydoc);
  }

  getState(docId: string): Uint8Array {
    const ydoc = this.docs.get(docId);
    if (!ydoc) return new Uint8Array();
    return Y.encodeStateAsUpdate(ydoc);
  }

  getStateVector(docId: string): Uint8Array {
    const ydoc = this.docs.get(docId);
    if (!ydoc) return new Uint8Array();
    return Y.encodeStateVector(ydoc);
  }

  computeDiff(docId: string, clientStateVector: Uint8Array): Uint8Array {
    const ydoc = this.getOrCreate(docId);
    return Y.encodeStateAsUpdate(ydoc, clientStateVector);
  }

  cleanup(docId: string) {
    const ydoc = this.docs.get(docId);
    if (ydoc) {
      ydoc.destroy();
      this.docs.delete(docId);
    }
  }
}
