import { TouchableOpacity } from 'react-native';
import type { EventItemProps } from '../types';

export const EventItem = <TData = any,>({
  event,
  onPress,
  renderEvent,
  renderListEvent,
  theme: _theme,
  compact: _compact = false,
}: EventItemProps<TData>) => {
  const handlePress = () => {
    onPress?.(event);
  };

  const eventRenderer = renderListEvent || renderEvent;
  if (eventRenderer) {
    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        {eventRenderer(event)}
      </TouchableOpacity>
    );
  }

  // No default rendering - custom renderer is required
  return null;
};
