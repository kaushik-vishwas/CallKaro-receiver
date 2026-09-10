import {
  getChatSocket,
  onChatEvent,
} from '@services/realtime/chatSocket';
import {callsRepository} from '../data/calls.repository';
import {
  getVideoCallProvider,
  joinWithAutoProvider,
} from '../providers/videoCallProvider';
import {CallSession} from '../types/videoCalling.types';

export const videoCallingService = {
  get: (callId: string) => callsRepository.get(callId),
  accept: (callId: string) => callsRepository.accept(callId),
  reject: (callId: string) => callsRepository.reject(callId),
  end: (callId: string, reason?: string) => callsRepository.end(callId, reason),
  heartbeat: (callId: string) => callsRepository.heartbeat(callId),
  getActive: () => callsRepository.getActive(),
  history: (limit?: number) => callsRepository.history(limit),
  mapWire: (row: Record<string, unknown>) => callsRepository.mapWire(row),
  async joinMedia(session: CallSession) {
    return joinWithAutoProvider(session);
  },
  async leaveMedia() {
    await getVideoCallProvider().leave();
  },
  isMockMedia: () => getVideoCallProvider().isMock(),
  connect: () => getChatSocket(),
  onEvent: onChatEvent,
};
