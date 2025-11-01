import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const USER_SETTINGS_KEY = "@edugestion_user_settings";
const CURRENT_USER_KEY = "@edugestion_current_user";

export default function ProfilScreen() {
  const router = useRouter();
  
  // États pour les paramètres
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [syncData, setSyncData] = useState(false);
  
  // États pour les modals
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);
  const [isSecurityModalVisible, setIsSecurityModalVisible] = useState(false);
  
  // États pour l'édition du profil
  const [editName, setEditName] = useState("Alice Dupont");
  const [editEmail, setEditEmail] = useState("alice.dupont@email.com");
  const [editStudentId, setEditStudentId] = useState("123456");
  const [editClass, setEditClass] = useState("Terminale S");
  
  // États pour la sécurité
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Charger les paramètres au démarrage
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem(USER_SETTINGS_KEY);
      if (settings) {
        const parsedSettings = JSON.parse(settings);
        setIsDarkMode(parsedSettings.darkMode || false);
        setNotifications(parsedSettings.notifications || true);
        setAutoSave(parsedSettings.autoSave || true);
        setSyncData(parsedSettings.syncData || false);
      }
    } catch (error) {
      console.error("Erreur chargement paramètres:", error);
    }
  };

  const saveSettings = async () => {
    try {
      const settings = {
        darkMode: isDarkMode,
        notifications,
        autoSave,
        syncData,
        lastUpdated: new Date().toISOString()
      };
      await AsyncStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Erreur sauvegarde paramètres:", error);
    }
  };

  // Sauvegarder les paramètres quand ils changent
  useEffect(() => {
    saveSettings();
  }, [isDarkMode, notifications, autoSave, syncData]);

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Déconnecter", 
          style: "destructive", 
          onPress: () => {
            AsyncStorage.removeItem(CURRENT_USER_KEY);
            router.replace("/signup");
          }
        }
      ]
    );
  };

  const handleEditProfile = () => {
    Alert.alert(
      "Profil mis à jour",
      "Vos informations ont été sauvegardées avec succès",
      [{ text: "OK" }]
    );
    setIsEditModalVisible(false);
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    Alert.alert(
      "Mot de passe modifié",
      "Votre mot de passe a été changé avec succès",
      [{ text: "OK" }]
    );
    setIsSecurityModalVisible(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleThemeChange = (theme) => {
    setIsDarkMode(theme === 'dark');
    setIsThemeModalVisible(false);
    Alert.alert(
      "Thème modifié",
      `Thème ${theme === 'dark' ? 'sombre' : 'clair'} appliqué`,
      [{ text: "OK" }]
    );
  };

  const handleSupport = () => {
    Alert.alert(
      "Support",
      "Contactez-nous à : support@edugestion.com",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Envoyer un email", onPress: () => {} }
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      "À propos",
      "EduGestion v1.0\n\nVotre application de gestion scolaire complète.\n\nDéveloppé avec ❤️ pour les étudiants.",
      [{ text: "Fermer" }]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Supprimer le compte",
      "Cette action est irréversible. Toutes vos données seront perdues.",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Supprimer", 
          style: "destructive",
          onPress: () => {
            AsyncStorage.multiRemove([CURRENT_USER_KEY, USER_SETTINGS_KEY]);
            router.replace("/signup");
          }
        }
      ]
    );
  };

  const menuItems = [
    {
      icon: "school-outline",
      title: "Informations académiques",
      subtitle: "Filière, année, établissement",
      color: "#4A6572",
      onPress: () => setIsEditModalVisible(true)
    },
    {
      icon: "notifications-outline",
      title: "Notifications",
      subtitle: "Gérer les alertes et rappels",
      color: "#FF6B6B",
      onPress: () => setNotifications(!notifications)
    },
    {
      icon: "lock-closed-outline",
      title: "Sécurité",
      subtitle: "Mot de passe et authentification",
      color: "#48DBFB",
      onPress: () => setIsSecurityModalVisible(true)
    },
    {
      icon: "color-palette-outline",
      title: "Apparence",
      subtitle: "Thème et interface",
      color: "#1DD1A1",
      onPress: () => setIsThemeModalVisible(true)
    },
    {
      icon: "cloud-upload-outline",
      title: "Sauvegarde",
      subtitle: "Sauvegarde automatique",
      color: "#F368E0",
      onPress: () => setAutoSave(!autoSave)
    },
    {
      icon: "sync-outline",
      title: "Synchronisation",
      subtitle: "Sync avec le cloud",
      color: "#FF9F43",
      onPress: () => setSyncData(!syncData)
    }
  ];

  const stats = [
    { label: "Notes", value: "24", color: "#4A6572", icon: "document-text" },
    { label: "Cours", value: "12", color: "#FF6B6B", icon: "calendar" },
    { label: "Tâches", value: "8", color: "#48DBFB", icon: "checkmark-done" },
    { label: "Progression", value: "78%", color: "#1DD1A1", icon: "trending-up" }
  ];

  const themes = [
    { name: "Clair", value: "light", icon: "sunny", color: "#FFD700" },
    { name: "Sombre", value: "dark", icon: "moon", color: "#4A6572" },
    { name: "Auto", value: "auto", icon: "phone-portrait", color: "#48DBFB" }
  ];

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      
      {/* Header */}
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <View style={styles.headerBackground} />
        <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>Mon Profil</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={isDarkMode ? "#E2E8F0" : "#4A6572"} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Profil */}
        <View style={[styles.profileSection, isDarkMode && styles.cardDark]}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AD</Text>
            </View>
            <TouchableOpacity style={styles.editAvatarButton}>
              <Ionicons name="camera" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.userName, isDarkMode && styles.textDark]}>{editName}</Text>
          <Text style={[styles.userEmail, isDarkMode && styles.textSecondaryDark]}>{editEmail}</Text>
          <Text style={[styles.userInfo, isDarkMode && styles.textSecondaryDark]}>
            ID: {editStudentId} • {editClass}
          </Text>

          <TouchableOpacity 
            style={styles.editProfileButton}
            onPress={() => setIsEditModalVisible(true)}
          >
            <Ionicons name="create-outline" size={16} color="#4A6572" />
            <Text style={styles.editProfileText}>Modifier le profil</Text>
          </TouchableOpacity>
        </View>

        {/* Statistiques */}
        <View style={[styles.section, isDarkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Votre Activité</Text>
          <View style={styles.statsContainer}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <View style={[styles.statCircle, { backgroundColor: stat.color }]}>
                  <Ionicons name={stat.icon} size={20} color="#FFF" />
                </View>
                <Text style={[styles.statValue, isDarkMode && styles.textDark]}>{stat.value}</Text>
                <Text style={[styles.statLabel, isDarkMode && styles.textSecondaryDark]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Paramètres */}
        <View style={[styles.section, isDarkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Paramètres</Text>
          <View style={styles.menuList}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={item.onPress}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={20} color="#FFF" />
                </View>
                <View style={styles.menuContent}>
                  <Text style={[styles.menuTitle, isDarkMode && styles.textDark]}>{item.title}</Text>
                  <Text style={[styles.menuSubtitle, isDarkMode && styles.textSecondaryDark]}>{item.subtitle}</Text>
                </View>
                {item.title === "Notifications" && (
                  <Switch
                    value={notifications}
                    onValueChange={setNotifications}
                    trackColor={{ false: '#E2E8F0', true: item.color }}
                    thumbColor={notifications ? '#FFF' : '#FFF'}
                  />
                )}
                {item.title === "Sauvegarde" && (
                  <Switch
                    value={autoSave}
                    onValueChange={setAutoSave}
                    trackColor={{ false: '#E2E8F0', true: item.color }}
                    thumbColor={autoSave ? '#FFF' : '#FFF'}
                  />
                )}
                {item.title === "Synchronisation" && (
                  <Switch
                    value={syncData}
                    onValueChange={setSyncData}
                    trackColor={{ false: '#E2E8F0', true: item.color }}
                    thumbColor={syncData ? '#FFF' : '#FFF'}
                  />
                )}
                {!['Notifications', 'Sauvegarde', 'Synchronisation'].includes(item.title) && (
                  <Ionicons name="chevron-forward" size={20} color={isDarkMode ? "#718096" : "#CBD5E0"} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Actions importantes */}
        <View style={[styles.section, isDarkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Actions</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.supportButton]}
              onPress={handleSupport}
            >
              <Ionicons name="headset-outline" size={20} color="#4A6572" />
              <Text style={styles.actionButtonText}>Support</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, styles.aboutButton]}
              onPress={handleAbout}
            >
              <Ionicons name="information-circle-outline" size={20} color="#4A6572" />
              <Text style={styles.actionButtonText}>À propos</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.actionButton, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#FFF" />
            <Text style={[styles.actionButtonText, styles.logoutText]}>Se déconnecter</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDeleteAccount}
          >
            <Ionicons name="trash-outline" size={20} color="#FFF" />
            <Text style={[styles.actionButtonText, styles.deleteText]}>Supprimer le compte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal d'édition du profil */}
      <Modal visible={isEditModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDarkMode && styles.textDark]}>Modifier le profil</Text>
              <TouchableOpacity 
                onPress={() => setIsEditModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? "#E2E8F0" : "#666"} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Nom complet</Text>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
              />

              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Email</Text>
              <TextInput
                value={editEmail}
                onChangeText={setEditEmail}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
                keyboardType="email-address"
              />

              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Numéro étudiant</Text>
              <TextInput
                value={editStudentId}
                onChangeText={setEditStudentId}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
              />

              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Classe/Filière</Text>
              <TextInput
                value={editClass}
                onChangeText={setEditClass}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnSecondary]}
                  onPress={() => setIsEditModalVisible(false)}
                >
                  <Text style={styles.modalBtnSecondaryText}>Annuler</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnPrimary]}
                  onPress={handleEditProfile}
                >
                  <Text style={styles.modalBtnPrimaryText}>Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de changement de thème */}
      <Modal visible={isThemeModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDarkMode && styles.textDark]}>Choisir un thème</Text>
              <TouchableOpacity 
                onPress={() => setIsThemeModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? "#E2E8F0" : "#666"} />
              </TouchableOpacity>
            </View>

            <View style={styles.themesContainer}>
              {themes.map((theme, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.themeOption,
                    isDarkMode === (theme.value === 'dark') && styles.themeOptionSelected
                  ]}
                  onPress={() => handleThemeChange(theme.value)}
                >
                  <View style={[styles.themeIcon, { backgroundColor: theme.color }]}>
                    <Ionicons name={theme.icon} size={24} color="#FFF" />
                  </View>
                  <Text style={[styles.themeName, isDarkMode && styles.textDark]}>{theme.name}</Text>
                  {isDarkMode === (theme.value === 'dark') && (
                    <Ionicons name="checkmark-circle" size={20} color="#4A6572" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de sécurité */}
      <Modal visible={isSecurityModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDarkMode && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDarkMode && styles.textDark]}>Changer le mot de passe</Text>
              <TouchableOpacity 
                onPress={() => setIsSecurityModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={24} color={isDarkMode ? "#E2E8F0" : "#666"} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Mot de passe actuel</Text>
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
                secureTextEntry
              />

              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Nouveau mot de passe</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
                secureTextEntry
              />

              <Text style={[styles.inputLabel, isDarkMode && styles.textDark]}>Confirmer le mot de passe</Text>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholderTextColor="#999"
                secureTextEntry
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnSecondary]}
                  onPress={() => setIsSecurityModalVisible(false)}
                >
                  <Text style={styles.modalBtnSecondaryText}>Annuler</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnPrimary]}
                  onPress={handleChangePassword}
                >
                  <Text style={styles.modalBtnPrimaryText}>Changer le mot de passe</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Navigation moderne */}
      <View style={[styles.bottomNav, isDarkMode && styles.bottomNavDark]}>
        {[
          { icon: "home-outline", label: "Accueil", route: "/" },
          { icon: "calendar-outline", label: "Emploi du temps", route: "/EmploiTemps" },
          { icon: "person", label: "Profil", route: "/profil" },
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.navItem}
            onPress={() => router.push(item.route)}
          >
            <Ionicons 
              name={item.icon} 
              size={22} 
              color={item.route === "/profil" ? "#4A6572" : (isDarkMode ? "#E2E8F0" : "#666")} 
            />
            <Text 
              style={[
                styles.navText,
                isDarkMode && styles.navTextDark,
                item.route === "/profil" && styles.navTextActive
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F8FAFD" 
  },
  containerDark: {
    backgroundColor: "#1A202C"
  },
  header: {
    paddingVertical: 20,
    alignItems: "center",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  headerDark: {
    backgroundColor: "#2D3748"
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: "800", 
    color: "#2D3748",
  },
  headerTitleDark: {
    color: "#E2E8F0"
  },
  settingsButton: {
    position: 'absolute',
    right: 20,
    top: 20,
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  cardDark: {
    backgroundColor: "#2D3748"
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4A6572',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4A6572',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#718096',
    marginBottom: 2,
  },
  userInfo: {
    fontSize: 14,
    color: '#A0AEC0',
    marginBottom: 16,
  },
  textDark: {
    color: "#E2E8F0"
  },
  textSecondaryDark: {
    color: "#A0AEC0"
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(74, 101, 114, 0.1)',
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  editProfileText: {
    fontSize: 14,
    color: '#4A6572',
    fontWeight: '600',
    marginLeft: 6,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D3748',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
  },
  menuList: {
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 14,
    color: '#718096',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  supportButton: {
    backgroundColor: 'rgba(74, 101, 114, 0.1)',
  },
  aboutButton: {
    backgroundColor: 'rgba(74, 101, 114, 0.1)',
  },
  logoutButton: {
    backgroundColor: '#4A6572',
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#F56565',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A6572',
  },
  logoutText: {
    color: '#FFFFFF',
  },
  deleteText: {
    color: '#FFFFFF',
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomNavDark: {
    backgroundColor: "#2D3748",
    borderTopColor: "#4A5568"
  },
  navItem: { 
    alignItems: "center",
    paddingHorizontal: 12,
  },
  navText: { 
    fontSize: 12, 
    color: "#666", 
    marginTop: 4,
    fontWeight: '500',
  },
  navTextDark: {
    color: "#A0AEC0"
  },
  navTextActive: {
    color: "#4A6572",
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalContentDark: {
    backgroundColor: "#2D3748"
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalForm: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F7FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 16,
    color: '#2D3748',
  },
  inputDark: {
    backgroundColor: "#4A5568",
    borderColor: "#718096",
    color: "#E2E8F0"
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalBtnSecondary: {
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalBtnSecondaryText: {
    color: '#4A5568',
    fontWeight: '600',
  },
  modalBtnPrimary: {
    backgroundColor: '#4A6572',
  },
  modalBtnPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  themesContainer: {
    padding: 20,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#F7FAFC',
  },
  themeOptionSelected: {
    backgroundColor: 'rgba(74, 101, 114, 0.1)',
    borderWidth: 2,
    borderColor: '#4A6572',
  },
  themeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  themeName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
});