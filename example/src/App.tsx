import { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Provider as PaperProvider, Card, Text } from 'react-native-paper';
import {
  FullCalendar,
  type CalendarEvent,
  type ViewMode,
} from 'react-native-mat-calendar';

// Sample events data
const sampleEvents: CalendarEvent[] = [
  {
    id: '1',
    date: '20241215', // December 15, 2024
    startTime: '10:00',
    endTime: '11:30',
    color: '#FF5722',
    data: {
      title: 'Team Meeting',
      description: 'Weekly team sync',
      location: 'Conference Room A',
    },
  },
  {
    id: '2',
    date: '20241215',
    startTime: '14:00',
    endTime: '15:00',
    color: '#2196F3',
    data: {
      title: 'Client Call',
      description: 'Project discussion',
      location: 'Zoom',
    },
  },
  {
    id: '3',
    date: '20241216',
    startTime: '09:00',
    endTime: '10:00',
    color: '#4CAF50',
    data: {
      title: 'Standup',
      description: 'Daily standup meeting',
      location: 'Slack',
    },
  },
  {
    id: '4',
    date: '20241216',
    startTime: '13:00',
    endTime: '14:30',
    color: '#9C27B0',
    data: {
      title: 'Code Review',
      description: 'Review PR #123',
      location: 'GitHub',
    },
  },
  {
    id: '5',
    date: '20241217',
    startTime: '11:00',
    endTime: '12:00',
    color: '#FF9800',
    data: {
      title: 'Lunch',
      description: 'Team lunch',
      location: 'Restaurant',
    },
  },
];

export default function App() {
  const [selectedDate, setSelectedDate] = useState<string>('20241215');
  const [viewMode, setViewMode] = useState<ViewMode>('month');

  const handleEventPress = (event: CalendarEvent) => {
    console.log('Event pressed:', event);
    // You can show an alert, navigate to details, etc.
  };

  const handleDateSelect = (date: string) => {
    console.log('Date selected:', date);
    setSelectedDate(date);
  };

  const handleViewModeChange = (mode: ViewMode) => {
    console.log('View mode changed:', mode);
    setViewMode(mode);
  };

  // Custom event renderer for week/day views
  const renderWeekEvent = (event: CalendarEvent) => (
    <Card
      style={[
        styles.eventCard,
        styles.eventCardWithColor,
        {
          backgroundColor: event.color || '#2196F3',
        },
      ]}
    >
      <Text style={styles.eventTitle} numberOfLines={1}>
        {event.data.title}
      </Text>
      <Text style={styles.eventTime} numberOfLines={1}>
        {event.startTime} - {event.endTime}
      </Text>
    </Card>
  );

  // Custom event renderer for list view
  const renderListEvent = (event: CalendarEvent) => (
    <Card style={styles.listEventCard}>
      <Card.Content>
        <View style={styles.listEventHeader}>
          <View
            style={[
              styles.eventColorBar,
              { backgroundColor: event.color || '#2196F3' },
            ]}
          />
          <View style={styles.listEventContent}>
            <Text variant="titleMedium" style={styles.listEventTitle}>
              {event.data.title}
            </Text>
            <Text variant="bodySmall" style={styles.listEventDescription}>
              {event.data.description}
            </Text>
            <Text variant="bodySmall" style={styles.listEventTime}>
              {event.startTime} - {event.endTime}
            </Text>
            {event.data.location && (
              <Text variant="bodySmall" style={styles.listEventLocation}>
                📍 {event.data.location}
              </Text>
            )}
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        <FullCalendar
          events={sampleEvents}
          viewMode={viewMode}
          currentDate={selectedDate}
          selectedDate={selectedDate}
          onDateSelect={handleDateSelect}
          onEventPress={handleEventPress}
          onViewModeChange={handleViewModeChange}
          renderWeekEvent={renderWeekEvent}
          renderDayEvent={renderWeekEvent}
          renderListEvent={renderListEvent}
          locale={{
            monthNames: [
              'January',
              'February',
              'March',
              'April',
              'May',
              'June',
              'July',
              'August',
              'September',
              'October',
              'November',
              'December',
            ],
            monthNamesShort: [
              'Jan',
              'Feb',
              'Mar',
              'Apr',
              'May',
              'Jun',
              'Jul',
              'Aug',
              'Sep',
              'Oct',
              'Nov',
              'Dec',
            ],
            dayNames: [
              'Sunday',
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
            ],
            dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            today: 'Today',
            firstDayOfWeek: 0, // Sunday
          }}
          timeRange={{ startHour: 8, endHour: 18 }}
          todayNowColorLine="#FF0000"
        />
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: '#666',
  },
  eventCard: {
    borderRadius: 4,
  },
  eventCardWithColor: {
    padding: 4,
  },
  eventTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  eventTime: {
    color: '#fff',
    fontSize: 10,
    opacity: 0.9,
  },
  listEventCard: {
    marginVertical: 4,
    marginHorizontal: 8,
  },
  listEventHeader: {
    flexDirection: 'row',
  },
  eventColorBar: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  listEventContent: {
    flex: 1,
  },
  listEventTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  listEventDescription: {
    color: '#666',
    marginBottom: 4,
  },
  listEventTime: {
    color: '#2196F3',
    fontWeight: '500',
    marginBottom: 2,
  },
  listEventLocation: {
    color: '#999',
    marginTop: 4,
  },
});
