
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();

  const quickActions = [
    {
      icon: "document-text",
      name: "Notes & Carnet",
      description: "Gérer vos notes",
      route: "/notes",
      color: "#4A6572",
      iconType: "Ionicons"
    },
    {
      icon: "calendar-alt",
      name: "Emploi du temps",
      description: "Voir votre planning",
      route: "/EmploiTemps",
      color: "#FF6B6B",
      iconType: "FontAwesome5"
    },
    {
      icon: "notifications",
      name: "Notifications",
      description: "Alertes importantes",
      route: "/notification",
      color: "#48DBFB",
      iconType: "Ionicons"
    },
    {
      icon: "payment",
      name: "Paiements",
      description: "Gestion financière",
      route: "/paiement",
      color: "#1DD1A1",
      iconType: "MaterialIcons"
    },
  
  
  ];

  const renderIcon = (item) => {
    const props = { size: 28, color: "#FFF" };
    
    switch (item.iconType) {
      case "MaterialIcons":
        return <MaterialIcons name={item.icon} {...props} />;
      case "FontAwesome5":
        return <FontAwesome5 name={item.icon} {...props} />;
      default:
        return <Ionicons name={item.icon} {...props} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header avec dégradé */}
      <View style={styles.header}>
        <View style={styles.headerBackground} />
        <Text style={styles.headerTitle}>EduGestion</Text>
        <Text style={styles.headerSubtitle}>Votre assistant éducatif</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Section de bienvenue */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcome}>Bonjour,</Text>
            <Text style={styles.name}>Alice 👋</Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
          </View>

          {/* Cartes statistiques */}
          <View style={styles.statsSection}>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: 'rgba(74, 101, 114, 0.1)' }]}>
                  <Ionicons name="document-text" size={20} color="#4A6572" />
                </View>
                <Text style={styles.statNumber}>12</Text>
                <Text style={styles.statLabel}>Notes</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
                  <Ionicons name="time" size={20} color="#FF6B6B" />
                </View>
                <Text style={styles.statNumber}>3</Text>
                <Text style={styles.statLabel}>Cours aujourd'hui</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: 'rgba(29, 209, 161, 0.1)' }]}>
                  <Ionicons name="checkmark-done" size={20} color="#1DD1A1" />
                </View>
                <Text style={styles.statNumber}>8</Text>
                <Text style={styles.statLabel}>Tâches terminées</Text>
              </View>
            </View>
          </View>

          {/* Actions rapides */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Actions rapides</Text>
              <Ionicons name="flash" size={20} color="#4A6572" />
            </View>

            <View style={styles.grid}>
              {quickActions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.card}
                  onPress={() => router.push(action.route)}
                >
                  <View style={[styles.cardIcon, { backgroundColor: action.color }]}>
                    {renderIcon(action)}
                  </View>
                  <Text style={styles.cardTitle}>{action.name}</Text>
                  <Text style={styles.cardDescription}>{action.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Prochain cours */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Prochain cours</Text>
              <Ionicons name="calendar" size={20} color="#4A6572" />
            </View>

            <View style={styles.nextClassCard}>
              <View style={styles.classTime}>
                <Text style={styles.classHour}>08:00</Text>
                <Text style={styles.classDuration}>- 09:30</Text>
              </View>
              
              <View style={styles.classInfo}>
                <Text style={styles.className}>Mathématiques Avancées</Text>
                <Text style={styles.classRoom}>Salle 204 - Bâtiment A</Text>
                <Text style={styles.classTeacher}>Prof. Martin Dupont</Text>
              </View>

              <View style={styles.classStatus}>
                <View style={[styles.statusDot, { backgroundColor: '#48BB78' }]} />
                <Text style={styles.statusText}>Dans 45 min</Text>
              </View>
            </View>
          </View>

          {/* Notes récentes */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Notes récentes</Text>
              <Ionicons name="star" size={20} color="#4A6572" />
            </View>

            <View style={styles.notesPreview}>
              <View style={styles.notePreviewItem}>
                <View style={styles.notePreviewHeader}>
                  <Text style={styles.notePreviewTitle}>Théorèmes fondamentaux</Text>
                  <Text style={styles.notePreviewTime}>10:30</Text>
                </View>
                <Text style={styles.notePreviewContent} numberOfLines={2}>
                  Les théorèmes de Pythagore et Thalès appliqués aux triangles rectangles...
                </Text>
                <View style={[styles.notePreviewCategory, { backgroundColor: '#4A6572' }]}>
                  <Text style={styles.notePreviewCategoryText}>Mathématiques</Text>
                </View>
              </View>

              <View style={styles.notePreviewItem}>
                <View style={styles.notePreviewHeader}>
                  <Text style={styles.notePreviewTitle}>Révolution française</Text>
                  <Text style={styles.notePreviewTime}>Hier</Text>
                </View>
                <Text style={styles.notePreviewContent} numberOfLines={2}>
                  Dates clés et personnages importants de la période révolutionnaire...
                </Text>
                <View style={[styles.notePreviewCategory, { backgroundColor: '#FF6B6B' }]}>
                  <Text style={styles.notePreviewCategoryText}>Histoire</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push("/notes")}
            >
              <Text style={styles.seeAllText}>Voir toutes les notes</Text>
              <Ionicons name="arrow-forward" size={16} color="#4A6572" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Navigation moderne */}
      <View style={styles.bottomNav}>
        {[
          { icon: "home", label: "Accueil", route: "/" },
          { icon: "calendar-outline", label: "Emploi du temps", route: "/EmploiTemps" },
          { icon: "person-outline", label: "Profil", route: "/profil" },
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.navItem}
            onPress={() => router.push(item.route)}
          >
            <Ionicons 
              name={item.icon} 
              size={22} 
              color={item.route === "/" ? "#4A6572" : "#666"} 
            />
            <Text 
              style={[
                styles.navText,
                item.route === "/" && styles.navTextActive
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
  header: {
    paddingVertical: 25,
    alignItems: "center",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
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
    fontSize: 28, 
    fontWeight: "800", 
    color: "#2D3748",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#718096",
    fontWeight: "500",
  },
  scrollView: {
    flex: 1,
  },
  content: { 
    padding: 16,
    paddingBottom: 100,
  },
  welcomeSection: {
    marginBottom: 24,
  },
  welcome: { 
    fontSize: 18, 
    color: "#718096",
    marginBottom: 4,
  },
  name: { 
    fontSize: 32, 
    fontWeight: "800", 
    color: "#2D3748",
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: "#A0AEC0",
    fontWeight: '500',
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { 
    fontSize: 20, 
    fontWeight: "700", 
    color: "#2D3748",
  },
  statsSection: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
  },
  grid: {
    flexDirection: "row", 
    flexWrap: "wrap", 
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: { 
    fontSize: 15, 
    fontWeight: "700", 
    color: "#2D3748", 
    textAlign: 'center',
    marginBottom: 4,
  },
  cardDescription: { 
    fontSize: 12, 
    color: "#718096",
    textAlign: 'center',
  },
  nextClassCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  classTime: {
    alignItems: 'center',
    marginRight: 16,
  },
  classHour: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  classDuration: {
    fontSize: 12,
    color: '#718096',
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  classRoom: {
    fontSize: 14,
    color: '#4A5568',
    marginBottom: 2,
  },
  classTeacher: {
    fontSize: 12,
    color: '#718096',
  },
  classStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#48BB78',
    fontWeight: '600',
  },
  notesPreview: {
    marginBottom: 12,
  },
  notePreviewItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  notePreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notePreviewTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
    flex: 1,
    marginRight: 8,
  },
  notePreviewTime: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  notePreviewContent: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 18,
    marginBottom: 12,
  },
  notePreviewCategory: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  notePreviewCategoryText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#4A6572',
    fontWeight: '600',
    marginRight: 6,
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
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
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
  navTextActive: {
    color: "#4A6572",
    fontWeight: '700',
  },
});