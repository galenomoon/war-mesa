export const ROOM_SYNC_REQUEST_EVENT = 'war-mesa:sync-requested'

export function requestRoomSync() {
  window.dispatchEvent(new Event(ROOM_SYNC_REQUEST_EVENT))
}
