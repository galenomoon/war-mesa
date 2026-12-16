import type { RoomState } from '@war-mesa/core'
import { describeFeedEntry } from '../_utils/describe-feed-entry'

const VISIBLE_FEED_ENTRIES = 9

export function TvFeedColumn({ state }: { state: RoomState }) {
  const recentEntries = state.feed.slice(-VISIBLE_FEED_ENTRIES - 1, -1).reverse()
  return (
    <ul className="flex flex-col gap-[1vh] text-[min(1.15vw,2.05vh)] text-ink-muted">
      {recentEntries.map((entry, index) => (
        <li key={entry.eventId} style={{ opacity: 1 - index * 0.09 }}>
          {describeFeedEntry(state, entry)}
        </li>
      ))}
    </ul>
  )
}
