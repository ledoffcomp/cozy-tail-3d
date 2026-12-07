import { ROOMS_META, ROOM_ORDER } from '../data/catalog';
import type { RoomId } from '../types/game';
import { RoomIcon } from './GameIcons';

interface RoomNavProps {
  activeRoom: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
}

export function RoomNav({ activeRoom, onSelectRoom }: RoomNavProps) {
  return (
    <nav className="room-nav" aria-label="Комнаты квартиры">
      {ROOM_ORDER.map((rId) => {
        const meta = ROOMS_META[rId];
        return (
          <button
            key={rId}
            type="button"
            className={`room-tab ${activeRoom === rId ? 'active' : ''}`}
            onClick={() => onSelectRoom(rId)}
          >
            <RoomIcon room={rId} size={24} />
            <span>{meta.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
