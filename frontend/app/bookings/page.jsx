'use client';

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Import from DesignSystem which has Colors, Spacing, Radius
import { Colors, Spacing, Radius } from '../../components/ui/DesignSystem';

// Define formatPrice and formatDate helpers since they're used but not in DesignSystem yet
const formatPrice = (price) => `₦${price}`;
const formatDate = (date) => new Date(date).toLocaleDateString();

// Re-export needed constants for consistency with other components
export { Colors, Spacing, Radius, formatPrice, formatDate };

import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import NavbarV2 from '../../components/NavbarV2';
import { useAuth } from '../../lib/auth.client';
import API from '../../lib/api';

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await API.get('bookings/');
      setBookings(res.data || []);
    } catch (error) {
      console.warn('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && b.status === 'PENDING') ||
      (filter === 'accepted' && b.status === 'ACCEPTED') ||
      (filter === 'completed' && b.status === 'COMPLETED');

    const matchesSearch =
      !search ||
      (b.service_title && b.service_title.toLowerCase().includes(search.toLowerCase())) ||
      (b.customer_name && b.customer_name.toLowerCase().includes(search.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  const renderItem = (item) => {
    const isCustomer = user && b.customer_id === user.id; // simplified
    const statusColor = {
      PENDING: Colors.getColor('primary'),
      ACCEPTED: Colors.getColor('emerald'),
      COMPLETED: Colors.getColor('textMuted'),
    }[item.status] || Colors.getColor('textSecondary');

    return (
      <View style={styles.bookingCard} key={item.id}>
        <View style={styles.header}>
          <View style={styles.info}>
            <Text style={styles.serviceTitle}>{item.service_title}</Text>
            <Text style={styles.customerName}>{item.customer_name}</Text>
          </View>
          <Badge text={item.status} variant="default" size="sm" />
        </View>

        <View style={styles.body}>
          <Text style={styles.date}>Scheduled: {formatDate(item.scheduled_date)}</Text>
          <Text style={styles.amount}>₦{formatPrice(item.price)}</Text>
        </View>

        <View style={actions(item, isCustomer)}>
          {isCustomer && !item.customer_paid && (
            <TouchableOpacity style={styles.payBtn} onPay={() => payBooking(item.id)}>
              <Text style={styles.payText}>Pay ₦{formatPrice(item.price)}</Text>
            </TouchableOpacity>
          )}
          {!isCustomer && (
            <TouchableOpacity style={styles.detailsBtn} onPress={() => viewDetails(item.id)}>
              <Text style={styles.detailsText}>View Details</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const payBooking = async (id) => {
    try {
      await API.post(`payments/`, { booking: id, amount: 0, type: 'customer' });
      Alert.alert('Success', 'Payment processed successfully');
      loadBookings();
    } catch (e) {
      Alert.alert('Error', 'Payment failed');
    }
  };

  const viewDetails = (id) => {
    // Navigate to detail page
    console.log('View details for:', id);
  };

  return (
    <View style={styles.page}>
      <NavbarV2 title="Bookings" />

      <View style={filtersBar}>
        <Text style={filtersLabel}>Filter</Text>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'all' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('all')}
        >
          <Ionicons name="grid" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'pending' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('pending')}
        >
          <Ionicons name="clock" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>Pending</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'accepted' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('accepted')}
        >
          <Ionicons name="check-circle" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>Accepted</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'completed' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('completed')}
        >
          <Ionicons name="check-square" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>Completed</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.searchInput}
          placeholder="Search bookings..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadBookings}
            tintColor={Colors.getColor('primary')}
          />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color={Colors.getColor('primary')} />
        ) : filteredBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={40} color={Colors.getColor('textMuted')} />
            <Text style={styles.emptyTitle}>No bookings found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting filters or searching for a service.
            </Text>
          </View>
        ) : (
          filteredBookings.map((b) => renderItem(b))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.getColor('background'),
  },
  filtersBar: {
    padding: Spacing.md,
    backgroundColor: Colors.getColor('surface'),
    borderRadius: Radius.lg,
    margin: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    overflowX: 'auto',
  },
  filterBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.getColor('borderLight'),
    backgroundColor: Colors.getColor('surface'),
  },
  filterBtnActive: {
    backgroundColor: Colors.getColor('primaryAlpha10'),
    borderColor: Colors.getColor('primary'),
  },
  filterText: {
    fontSize: 11,
    color: Colors.getColor('textSecondary'),
    marginLeft: 4,
  },
  label: { fontSize: 11, color: Colors.getColor('textMuted') },
  searchInput: {
    flex: 1,
    height: 40,
    borderColor: Colors.getColor('border'),
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    color: Colors.getColor('text'),
    backgroundColor: Colors.getColor('background'),
    marginLeft: Spacing.sm,
  },
  bookingCard: {
    backgroundColor: Colors.getColor('surface'),
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.getColor('border'),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  info: {},
  serviceTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: Colors.getColor('textPrimary'),
  },
  customerName: {
    fontSize: 10,
    color: Colors.getColor('textMuted'),
    textTransform: 'uppercase',
  },
  badge: { marginRight: 4 },
  body: {
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
  },
  date: {
    fontSize: 11,
    color: Colors.getColor('textMuted'),
    marginBottom: 4,
  },
  amount: {
    fontSize: 16,
    fontWeight: 600,
    color: Colors.getColor('primary'),
  },
  actions: (item, isCustomer) => ({
    payBtn: {
      backgroundColor: Colors.getColor('primary'),
      paddingVertical: 8,
      borderRadius: Radius.md,
      alignItems: 'center',
      marginBottom: 4,
    },
    payText: {
      color: '#ffffff',
      fontSize: 11,
      fontWeight: 600,
    },
    detailsBtn: {
      backgroundColor: Colors.getColor('surface'),
      paddingVertical: 8,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: Colors.getColor('primary'),
      alignItems: 'center',
      marginBottom: 4,
    },
    detailsText: {
      color: Colors.getColor('primary'),
      fontSize: 11,
      fontWeight: 600,
    },
  }),
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 16,
    color: Colors.getColor('text'),
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: Colors.getColor('textMuted'),
  },
});

export default BookingsPage;
export { BookingsPage };