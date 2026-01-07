import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ipAddress, ipsaja } from '../../IpPublic';

interface User {
  id: number;
  name: string;
  email: string;
  photo?: string | null;
  photo2210045?: string | null;
}

export default function KirimUangScreen({ navigation }: { navigation: any }) {
  const [emailPenerima, setEmailPenerima] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [userPenerima, setUserPenerima] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [saldoUser, setSaldoUser] = useState(0);

  useEffect(() => {
    fetchSaldo();
  }, []);

  const fetchSaldo = async () => {
    const token = (await AsyncStorage.getItem('userToken')) || (await AsyncStorage.getItem('user_token'));
    try {
      const response = await fetch(`${ipAddress}/get-saldo`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const res = await response.json();
      if (response.ok) {
        setSaldoUser(res.data?.jumlahsaldo ?? 0);
      }
    } catch (error) {
      console.log('Error fetching saldo:', error);
    }
  };

  const fetchAllUsers = async () => {
    setLoadingUsers(true);
    const token = (await AsyncStorage.getItem('userToken')) || (await AsyncStorage.getItem('user_token'));
    try {
      const response = await fetch(`${ipAddress}/transfer/users`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setAllUsers(res.data);
        setShowUserModal(true);
      } else {
        Alert.alert('Error', res.msg || 'Gagal mengambil daftar user');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat mengambil daftar user');
    } finally {
      setLoadingUsers(false);
    }
  };


  const cariUserByEmail = async () => {
    if (!emailPenerima.trim()) {
      Alert.alert('Peringatan', 'Masukkan email penerima');
      return;
    }
    setSearchLoading(true);
    const token = (await AsyncStorage.getItem('userToken')) || (await AsyncStorage.getItem('user_token'));
    try {
      const response = await fetch(`${ipAddress}/transfer/cari-user`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email_2210045: emailPenerima }),
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setUserPenerima(res.data);
        Alert.alert('Sukses', `User ditemukan: ${res.data.name}`);
      } else {
        setUserPenerima(null);
        Alert.alert('Error', res.msg || 'User tidak ditemukan');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat mencari user');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleKirimUang = async () => {
    if (!userPenerima) {
      Alert.alert('Peringatan', 'Pilih penerima terlebih dahulu');
      return;
    }
    if (!jumlah || parseFloat(jumlah) <= 0) {
      Alert.alert('Peringatan', 'Masukkan jumlah yang valid');
      return;
    }
    if (!keterangan.trim()) {
      Alert.alert('Peringatan', 'Masukkan keterangan transfer');
      return;
    }
    if (parseFloat(jumlah) > saldoUser) {
      Alert.alert('Peringatan', 'Saldo tidak mencukupi');
      return;
    }

    Alert.alert(
      'Konfirmasi Transfer',
      `Kirim Rp ${parseFloat(jumlah).toLocaleString('id-ID')} ke ${userPenerima.name}?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Kirim', onPress: prosesKirimUang },
      ]
    );
  };

  const prosesKirimUang = async () => {
    setLoading(true);
    const token = (await AsyncStorage.getItem('userToken')) || (await AsyncStorage.getItem('user_token'));
    try {
      const response = await fetch(`${ipAddress}/transfer/kirim`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email_penerima_2210045: userPenerima?.email,
          jumlah_2210045: parseFloat(jumlah),
          keterangan_2210045: keterangan,
        }),
      });
      const res = await response.json();
      if (response.ok && res.success) {
        Alert.alert('Sukses', res.message || 'Transfer berhasil!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Gagal', res.msg || 'Transfer gagal');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat melakukan transfer');
    } finally {
      setLoading(false);
    }
  };

  const selectUser = (user: User) => {
    setUserPenerima(user);
    setEmailPenerima(user.email);
    setShowUserModal(false);
  };

  const renderUserItem = ({ item }: { item: User }) => {
    const photoUrl = item.photo2210045 || item.photo;
    return (
      <TouchableOpacity style={styles.userItem} onPress={() => selectUser(item)}>
        {photoUrl ? (
          <Image 
            source={{ uri: photoUrl.startsWith('http') ? photoUrl : `${ipsaja}${photoUrl}` }} 
            style={styles.userPhoto} 
          />
        ) : (
          <View style={styles.userPhotoPlaceholder}>
            <Ionicons name="person" size={24} color="#dc2626" />
          </View>
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
      </TouchableOpacity>
    );
  };


  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#dc2626', '#ef4444']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kirim Uang</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <View style={styles.saldoContainer}>
        <Text style={styles.saldoLabel}>Saldo Anda</Text>
        <Text style={styles.saldoAmount}>Rp {saldoUser.toLocaleString('id-ID')}</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Email Penerima</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.inputEmail}
            placeholder="Masukkan email penerima"
            placeholderTextColor="#999"
            value={emailPenerima}
            onChangeText={setEmailPenerima}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.searchButton} onPress={cariUserByEmail} disabled={searchLoading}>
            {searchLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="search" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.pilihUserButton} onPress={fetchAllUsers} disabled={loadingUsers}>
          {loadingUsers ? (
            <ActivityIndicator size="small" color="#dc2626" />
          ) : (
            <>
              <Ionicons name="people" size={20} color="#dc2626" />
              <Text style={styles.pilihUserText}>Pilih dari Daftar User</Text>
            </>
          )}
        </TouchableOpacity>

        {userPenerima && (
          <View style={styles.selectedUser}>
            <Ionicons name="checkmark-circle" size={20} color="#16a34a" />
            <Text style={styles.selectedUserText}>
              Penerima: {userPenerima.name} ({userPenerima.email})
            </Text>
          </View>
        )}

        <Text style={styles.label}>Jumlah Transfer</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan jumlah"
          placeholderTextColor="#999"
          value={jumlah}
          onChangeText={setJumlah}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Keterangan</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Masukkan keterangan transfer"
          placeholderTextColor="#999"
          value={keterangan}
          onChangeText={setKeterangan}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleKirimUang}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Ionicons name="send" size={20} color="white" />
              <Text style={styles.submitButtonText}>Kirim Uang</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={showUserModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pilih Penerima</Text>
              <TouchableOpacity onPress={() => setShowUserModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={allUsers}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderUserItem}
              ListEmptyComponent={<Text style={styles.emptyText}>Tidak ada user tersedia</Text>}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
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
  saldoContainer: {
    backgroundColor: 'white',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    alignItems: 'center',
  },
  saldoLabel: {
    fontSize: 14,
    color: '#666',
  },
  saldoAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
    marginTop: 5,
  },
  formContainer: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 15,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputEmail: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#dc2626',
    padding: 12,
    borderRadius: 8,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
  },
  pilihUserButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
  },
  pilihUserText: {
    color: '#dc2626',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  selectedUser: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  selectedUserText: {
    color: '#16a34a',
    marginLeft: 8,
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#dc2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#fca5a5',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userPhoto: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userPhotoPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    marginLeft: 15,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    padding: 20,
    color: '#999',
  },
});
