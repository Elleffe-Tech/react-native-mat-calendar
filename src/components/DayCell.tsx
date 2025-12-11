import { StyleSheet, TouchableOpacity, View } from 'react-native';
//@ts-ignore
import { Text, useTheme } from 'react-native-paper';
import type { DayCellProps } from '../types';
import { isTodayString, parseDateString } from '../utils/dateUtils';

export const DayCell = <TData = any,>({
  date,
  isToday: isTodayProp,
  isSelected,
  isCurrentMonth,
  isDisabled,
  events,
  onPress,
  renderCellContent,
  renderEvent,
  renderMonthEvent,
  onEventPress,
  theme,
  isLastColumn: _isLastColumn = false,
  isLastRow: _isLastRow = false,
}: DayCellProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;
  const dateObj = parseDateString(date);
  const dayNumber = dateObj.getDate();
  const isTodayDate = isTodayProp || isTodayString(date);

  const handlePress = () => {
    if (!isDisabled) {
      onPress(date);
    }
  };

  const cellStyle = [
    styles.cell,
    {
      backgroundColor: activeTheme.colors.surface,
    },
    !isCurrentMonth && styles.inactiveCell,
    isTodayDate &&
      !isDisabled && {
        backgroundColor: activeTheme.colors.primaryContainer,
      },
    isSelected &&
      !isDisabled && {
        backgroundColor: activeTheme.colors.primary,
      },
    isDisabled && {
      backgroundColor:
        activeTheme.colors.surfaceDisabled || activeTheme.colors.surfaceVariant,
    },
  ];

  const dayTextStyle = [
    styles.dayText,
    {
      color: activeTheme.colors.onSurface,
    },
    !isCurrentMonth && {
      color: activeTheme.colors.onSurfaceDisabled,
    },
    isTodayDate &&
      !isDisabled && {
        color: activeTheme.colors.primary,
        fontWeight: 'bold' as const,
      },
    isSelected &&
      !isDisabled && {
        color: activeTheme.colors.onPrimary,
        fontWeight: 'bold' as const,
      },
    isDisabled && {
      color: activeTheme.colors.onSurfaceDisabled,
      textDecorationLine: 'line-through' as const,
    },
  ];

  const eventCount = events.length;
  const maxVisibleEvents = 3;

  return (
    <TouchableOpacity
      activeOpacity={isDisabled ? 1 : 0.7}
      onPress={handlePress}
      disabled={isDisabled}
      style={styles.container}
    >
      <View style={cellStyle}>
        <View style={[styles.content, isDisabled && styles.disabledContent]}>
          <Text style={dayTextStyle}>{dayNumber}</Text>

          {renderCellContent ? (
            renderCellContent(date, events)
          ) : renderMonthEvent || renderEvent ? (
            <View style={styles.eventsContainer}>
              {events.slice(0, maxVisibleEvents).map((event, index) => {
                const eventRenderer = renderMonthEvent || renderEvent;
                return (
                  <View
                    key={event.id || index}
                    onTouchEnd={() => onEventPress?.(event)}
                  >
                    {eventRenderer!(event)}
                  </View>
                );
              })}
              {eventCount > maxVisibleEvents && (
                <Text
                  style={[
                    styles.moreEventsText,
                    {
                      color: activeTheme.colors.onSurfaceVariant,
                    },
                  ]}
                >
                  +{eventCount - maxVisibleEvents}
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.eventsContainer}>
              {events.slice(0, maxVisibleEvents).map((event, index) => (
                <View
                  key={event.id || index}
                  style={[
                    styles.eventDot,
                    {
                      backgroundColor:
                        event.color || activeTheme.colors.primary,
                    },
                  ]}
                />
              ))}
              {eventCount > maxVisibleEvents && (
                <Text
                  style={[
                    styles.moreEventsText,
                    {
                      color: activeTheme.colors.onSurfaceVariant,
                    },
                  ]}
                >
                  +{eventCount - maxVisibleEvents}
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 1,
  },
  cell: {
    flex: 1,
    borderRadius: 0,
    borderWidth: 0,
    padding: 8,
    minHeight: 60,
  },
  inactiveCell: {
    opacity: 0.4,
  },
  content: {
    flex: 1,
    alignItems: 'flex-start',
  },
  disabledContent: {
    opacity: 0.5,
  },
  dayText: {
    fontSize: 14,
    marginBottom: 2,
  },
  eventsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    marginTop: 2,
    width: '100%',
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  moreEventsText: {
    fontSize: 10,
    marginLeft: 2,
  },
});
