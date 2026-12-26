'use client';

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, StyleSheet, TextInput } from 'react';

// DesignSystem imports
import { Colors, Spacing, Radius } from '../../components/ui/DesignSystem';

// Define formatPrice and formatDate helpers
const formatPrice = (price) => `₦${price}`;
const formatDate = (date) => new Date(date).toLocaleDateString();

// Re-export needed constants for consistency with other components
export { Colors, Spacing, Radius, formatPrice, formatDate };

import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import NavbarV2 from '../../components/NavbarV2';
import { useAuth } from '../../lib/auth.client';
import API from '../../lib/api';

// Web-compatible icon component - uses SVG paths instead of Ionicons
const IoniconsWeb = ({ name, size, color }) => {
  const iconMap = {
    grid: 'M3 3v2h2M3 8v2h2M3 13v2h2M18 3h-2v2M18 8h-2v2M18 13h-2v2M9 3v2h2M9 8v2h2M9 13v2h2M3 3h18M3 18h18M3 15H12v-2H3v2zm0-7h18v-2H3v2zm0 7h12v-2h-2v2zM9 10v5h2v-5H9zm7 3h2v2h-2v-2zm-7 0h2v2H2v-2zm0-7h2v-2H2v2zm7 0h2v2h-2V3z',
    clock: 'M12 7v6l4 3-4 3v-6c0-2.2-1.8-4-4-4s-4 2-4 4v6l-4-3 4-3v6c0 2.2 1.8 4 4 4s4-2 4-4v-6l4 3-4-3zM12 3V1c2.2 0 4 1.8 4 4v6H4V7zm0 0V1c2.2 0 4 1.8 4 4v6h8V3z',
    'check-circle': 'M4.95 2.75a2 2 0 0 1 2.2 1.76h10.1a2 2 0 0 1 1.7 2.26l-3.25 5.23a2 2 0 0 1-2.2 1.25H4.95a2 2 0 0 1-1.95-2.04l3.17-5.06zM15.14 7l-2.12 3.18a1 1 0 0 0 .6 1.63l1.93.95a1 1 0 0 1 1.23.7l1.34-1.88q.12-.08.12-.11zM4.95 15.25a2 2 0 0 1 2.2 1.76h6.3a2 2 0 0 1 1.7 2.25l-2.13 3.47a2 2 0 0 1-2.2 1.25H4.95a2 2 0 0 1-1.95-2.04l2.12-3.45zM9.86 22l-1.64-2.46c-.13-.1-.13-.26 0-.36l1.58-2.37a1 1 0 0 1 .6-.76l1.56.68q.14.03.28.06t.23.01l1.64-2.17a1 1 0 0 1 .5-.5l-.69-1.35q-.06-.12-.08-.26zM15.14 19l-2.12-3.18a1 1 0 0 0-.6-1.63l1.93-.95a1 1 0 0 1 1.23.7l1.34 1.88q.12.08.12.11z',
    'search-outline': 'M21.5 16.5a2.12 2.12 0 0 1-2.12-2.12H5.25a2.12 2.12 0 0 1 0-4.24h3.43L2.06 5.75a2 2 0 0 0-2.96 2.05 2 2 0 0 0 .68 3.39l2.24 3.35 5.36-8a2 2 0 0 1 2.85-.36h3.46a2 2 0 0 1 1.81 1.88l3.15 5.33 1.19-1.75a2 2 0 0 0 1.19-2.6H25.75a2.12 2.12 0 0 1-2.12 2.12zM5.25 21.5a4.25 4.25 0 1 1 0-8.5 4.25 4.25 0 0 1 0 8.5z',
  };

  const path = iconMap[name];
  if (!path) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ width: size, height: size }}
    >
      <path d={path} />
    </svg>
  );
};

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
          <IoniconsWeb name="grid" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'pending' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('pending')}
        >
          <IoniconsWeb name="clock" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>Pending</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'accepted' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('accepted')}
        >
          <IoniconsWeb name="check-circle" size={16} color={Colors.getColor('text')} />
          <Text style={styles.filterText}>Accepted</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === 'completed' && styles.filterBtnActive,
          ]}
          onPress={() => setFilter('completed')}
        >
          <IoniconsWeb name="check-square" size={16} color={Colors.getColor('text')} />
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
            <IoniconsWeb name="search-outline" size={40} color={Colors.getColor('textMuted')} />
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