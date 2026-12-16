import { createBrowserRouter } from 'react-router'
import { HomePage } from './routes/home/home-page'
import { RoomPage } from './routes/room/room-page'
import { TvPage } from './routes/tv/tv-page'

export function createAppRouter() {
  return createBrowserRouter([
    { path: '/', element: <HomePage /> },
    { path: '/sala/:roomCode', element: <RoomPage /> },
    { path: '/sala/:roomCode/tv', element: <TvPage /> },
  ])
}
