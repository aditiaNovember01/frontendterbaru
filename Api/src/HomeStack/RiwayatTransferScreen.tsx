import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ipAddress } from '../../IpPublic';
import { useFocusEffect } from '@react-navigation/native';

interface Transfer {
  id: number;
  notrans_2210045: string;
  tanggal_2210045: string;
  jumlah_2210045: number;
  keterangan_2210045: string;
  status_2210045: string;
  pengirim?: {
    id: number;
    name: string;
    email: string;
  };
  penerima?: {
    id: number;
    name: string;
    email: string;
  };
}

export default function RiwayatTransferScreen({ navigation }: { navigation: any }) {
  const [transferKeluar, setTransferKeluar] = useState<Transfer[]>([]);
  const [transferMasuk, setTransferMasuk] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'keluar' | 'masuk'>('keluar');

  const fetchRiwayat = async () => {
    const token = (await AsyncStorage.getItem('userToken')) || (await AsyncStorage.getItem('user_token'));
    try {
      const response = await fetch(`${ipAddress}/transfer/riwayat`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setTransferKeluar(res.data.transfer_keluar_2210045 || []);
        setTransferMasuk(res.data.transfer_masuk_2210045 || []);
      }
    } catch (error) {
      console.log('Error fetching riwayat:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRiwayat();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchRiwayat();
  };

  const renderTransferItem = (item: Transfer, type: 'keluar' | 'masuk') => {
    const isKeluar = type === 'keluar';
    const otherUser = isKeluar ? item.penerima : item.pengirim;

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.transferItem}
        onPress={() => navigation.navigate('DetailTransfer', { notrans: item.notrans_2210045 })}
      >
        <View style={[styles.iconContainer, isKeluar ? styles.iconKeluar : styles.iconMasuk]}>
          <Ionicons name={isKeluar ? 'arrow-up' : 'arrow-down'} size={24} color="white" />
        </View>
        <View style={styles.transferInfo}>
          <Text style={styles.transferName}>{otherUser?.name || 'Unknown'}</Text>
          <Text style={styles.transferEmail}>{otherUser?.email || ''}</Text>
          <Text style={styles.transferDate}>{item.tanggal_2210045}</Text>
        </View>
        <View style={styles.transferAmount}>
          <Text style={[styles.amountText, isKeluar ? styles.amountKeluar : styles.amountMasuk]}>
            {isKeluar ? '-' : '+'} Rp {item.jumlah_2210045.toLocaleString('id-ID')}
          </Text>
          <Text style={styles.transferStatus}>{item.status_2210045}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#dc2626', '#ef4444']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Transfer</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'keluar' && styles.activeTab]}
          onPress={() => setActiveTab('keluar')}
        >
          <Text style={[styles.tabText, activeTab === 'keluar' && styles.activeTabText]}>
            Keluar ({transferKeluar.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'masuk' && styles.activeTab]}
          onPress={() => setActiveTab('masuk')}
        >
          <Text style={[styles.tabText, activeTab === 'masuk' && styles.activeTabText]}>
            Masuk ({transferMasuk.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#dc2626']} />}
      >
        {activeTab === 'keluar' ? (
          transferKeluar.length > 0 ? (
            transferKeluar.map((item) => renderTransferItem(item, 'keluar'))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>Belum ada transfer keluar</Text>
            </View>
          )
        ) : transferMasuk.length > 0 ? (
          transferMasuk.map((item) => renderTransferItem(item, 'masuk'))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada transfer masuk</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fef2f2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 40,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 34,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 10,
    padding: 5,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#dc2626',
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  activeTabText: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  transferItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconKeluar: {
    backgroundColor: '#dc2626',
  },
  iconMasuk: {
    backgroundColor: '#16a34a',
  },
  transferInfo: {
    flex: 1,
    marginLeft: 15,
  },
  transferName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  transferEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  transferDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  transferAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  amountKeluar: {
    color: '#dc2626',
  },
  amountMasuk: {
    color: '#16a34a',
  },
  transferStatus: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
  },
});
