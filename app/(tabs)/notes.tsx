import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');
const STORAGE_KEY = "@edugestion_notes_v1";

export default function NotesScreen() {
  const router = useRouter();

  const [data, setData] = useState({ categories: [] });
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [isNoteFullscreen, setIsNoteFullscreen] = useState(false);
  const [isViewNoteFullscreen, setIsViewNoteFullscreen] = useState(false);
  const [viewingNote, setViewingNote] = useState(null);
  const [editingNoteContent, setEditingNoteContent] = useState("");
  const [editingNoteTitle, setEditingNoteTitle] = useState("");
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (data.categories.length > 0) {
      if (!selectedCategoryId) {
        setSelectedCategoryId(data.categories[0].id);
      } else {
        const exists = data.categories.some((c) => c.id === selectedCategoryId);
        if (!exists) setSelectedCategoryId(data.categories[0].id);
      }
    } else {
      setSelectedCategoryId(null);
    }
  }, [data.categories]);

  async function loadData() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setData(parsed);
      } else {
        const initial = {
          categories: [
            { 
              id: String(Date.now()), 
              name: "Général", 
              notes: [],
              color: "#4A6572"
            },
          ],
        };
        setData(initial);
        setSelectedCategoryId(initial.categories[0].id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      }
    } catch (e) {
      console.error("Erreur chargement notes:", e);
      Alert.alert("Erreur", "Impossible de charger les notes.");
    }
  }

  async function saveData(nextData) {
    try {
      setData(nextData);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    } catch (e) {
      console.error("Erreur sauvegarde notes:", e);
      Alert.alert("Erreur", "Impossible de sauvegarder les notes.");
    }
  }

  const categoryColors = ["#4A6572", "#FF6B6B", "#48DBFB", "#1DD1A1", "#F368E0", "#FF9F43"];

  async function addCategory() {
    const name = newCategoryName.trim();
    if (!name) return Alert.alert("Nom requis", "Donnez un nom à la catégorie.");
    
    const randomColor = categoryColors[Math.floor(Math.random() * categoryColors.length)];
    const newCat = { 
      id: String(Date.now()), 
      name, 
      notes: [],
      color: randomColor
    };
    const next = { ...data, categories: [newCat, ...data.categories] };
    await saveData(next);
    setNewCategoryName("");
    setSelectedCategoryId(newCat.id);
  }

  function confirmDeleteCategory(categoryId) {
    const category = data.categories.find((c) => c.id === categoryId);
    if (!category) return;
    if (category.notes.length > 0) {
      Alert.alert(
        "Supprimer la catégorie",
        "Cette catégorie contient des notes. Voulez-vous vraiment la supprimer ? Les notes seront perdues.",
        [
          { text: "Annuler", style: "cancel" },
          { text: "Supprimer", style: "destructive", onPress: () => deleteCategory(categoryId) },
        ]
      );
    } else {
      Alert.alert(
        "Supprimer la catégorie",
        `Supprimer "${category.name}" ?`,
        [
          { text: "Annuler", style: "cancel" },
          { text: "Supprimer", style: "destructive", onPress: () => deleteCategory(categoryId) },
        ]
      );
    }
  }

  async function deleteCategory(categoryId) {
    const nextCats = data.categories.filter((c) => c.id !== categoryId);
    const next = { ...data, categories: nextCats };
    await saveData(next);
  }

  async function addNote() {
    if (!selectedCategoryId) return Alert.alert("Aucune catégorie", "Créez ou sélectionnez une catégorie d'abord.");
    const title = noteTitle.trim() || "Sans titre";
    const content = noteContent.trim();
    const note = { 
      id: String(Date.now()), 
      title, 
      content, 
      createdAt: new Date().toISOString() 
    };

    const nextCats = data.categories.map((c) => {
      if (c.id === selectedCategoryId) {
        return { ...c, notes: [note, ...c.notes] };
      }
      return c;
    });
    await saveData({ ...data, categories: nextCats });
    setNoteTitle("");
    setNoteContent("");
  }

  function confirmDeleteNote(categoryId, noteId) {
    Alert.alert("Supprimer la note", "Voulez-vous supprimer cette note ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteNote(categoryId, noteId) },
    ]);
  }

  async function deleteNote(categoryId, noteId) {
    const nextCats = data.categories.map((c) => {
      if (c.id === categoryId) {
        return { ...c, notes: c.notes.filter((n) => n.id !== noteId) };
      }
      return c;
    });
    await saveData({ ...data, categories: nextCats });
  }

  function openEditModal(categoryId, note) {
    setEditingNote({ categoryId, note });
    setIsEditModalVisible(true);
  }

  async function saveEditedNote(updated) {
    try {
      const nextCats = data.categories.map((c) => {
        if (c.id === editingNote.categoryId) {
          return {
            ...c,
            notes: c.notes.map((n) => (n.id === updated.id ? { ...n, title: updated.title, content: updated.content } : n)),
          };
        }
        return c;
      });
      await saveData({ ...data, categories: nextCats });
      setIsEditModalVisible(false);
      setEditingNote(null);
    } catch (e) {
      console.error("Erreur edit note:", e);
      Alert.alert("Erreur", "Impossible de modifier la note.");
    }
  }

  // Fonctions pour le mode plein écran
  const openNoteFullscreen = () => {
    setIsNoteFullscreen(true);
  };

  const closeNoteFullscreen = () => {
    setIsNoteFullscreen(false);
  };

  const openViewNoteFullscreen = (note) => {
    setViewingNote(note);
    setEditingNoteTitle(note.title);
    setEditingNoteContent(note.content);
    setIsViewNoteFullscreen(true);
  };

  const closeViewNoteFullscreen = () => {
    setIsViewNoteFullscreen(false);
    setViewingNote(null);
    setEditingNoteTitle("");
    setEditingNoteContent("");
  };

  // Sauvegarder la note en mode plein écran
  const saveNoteInFullscreen = async () => {
    if (!viewingNote) return;

    const title = editingNoteTitle.trim() || "Sans titre";
    const content = editingNoteContent.trim();

    try {
      const nextCats = data.categories.map((c) => {
        if (c.id === selectedCategoryId) {
          return {
            ...c,
            notes: c.notes.map((n) => 
              n.id === viewingNote.id 
                ? { ...n, title, content } 
                : n
            ),
          };
        }
        return c;
      });
      
      await saveData({ ...data, categories: nextCats });
      closeViewNoteFullscreen();
      Alert.alert("Succès", "Note modifiée avec succès");
    } catch (e) {
      console.error("Erreur modification note:", e);
      Alert.alert("Erreur", "Impossible de modifier la note.");
    }
  };

  const activeCategory = data.categories.find((c) => c.id === selectedCategoryId);

  function renderNoteItem({ item, index }) {
    return (
      <Animated.View 
        style={[
          styles.noteItem,
          {
            opacity: fadeAnim,
            transform: [{
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50 * (index + 1), 0],
              })
            }]
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.noteContentArea}
          onPress={() => openViewNoteFullscreen(item)}
        >
          <View style={styles.noteHeader}>
            <View style={[styles.noteColorDot, { backgroundColor: activeCategory?.color || '#4A6572' }]} />
            <Text style={styles.noteTitle}>{item.title}</Text>
          </View>
          
          {item.content ? (
            <Text style={styles.noteContent} numberOfLines={4}>{item.content}</Text>
          ) : (
            <Text style={styles.noteContentEmpty}>— (vide)</Text>
          )}
          
          <View style={styles.noteFooter}>
            <Text style={styles.noteDate}>
              {new Date(item.createdAt).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.noteActions}>
          <TouchableOpacity 
            onPress={() => openEditModal(selectedCategoryId, item)} 
            style={[styles.iconBtn, styles.editBtn]}
          >
            <Ionicons name="pencil" size={18} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => confirmDeleteNote(selectedCategoryId, item.id)} 
            style={[styles.iconBtn, styles.deleteBtn]}
          >
            <Ionicons name="trash" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notes & Carnet</Text>
        <Text style={styles.headerSubtitle}>Organisez vos idées</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Section Catégories */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Catégories</Text>
              <Ionicons name="folder" size={20} color="#4A6572" />
            </View>

            <View style={styles.categoryContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScrollContent}
              >
                {data.categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      selectedCategoryId === cat.id && styles.categoryChipActive,
                      { borderLeftColor: cat.color }
                    ]}
                    onPress={() => setSelectedCategoryId(cat.id)}
                    onLongPress={() => confirmDeleteCategory(cat.id)}
                  >
                    <View style={[styles.categoryColor, { backgroundColor: cat.color }]} />
                    <Text 
                      style={[
                        styles.categoryText,
                        selectedCategoryId === cat.id && styles.categoryTextActive
                      ]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                    <View style={styles.noteCount}>
                      <Text style={styles.noteCountText}>{cat.notes.length}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Ajouter une catégorie */}
            <View style={styles.addCategoryCard}>
              <View style={styles.addCategoryHeader}>
                <Ionicons name="add-circle" size={20} color="#4A6572" />
                <Text style={styles.addCategoryTitle}>Nouvelle catégorie</Text>
              </View>
              <View style={styles.addCategoryRow}>
                <TextInput
                  placeholder="Nom de la catégorie..."
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  style={styles.input}
                  placeholderTextColor="#999"
                />
                <TouchableOpacity 
                  style={[
                    styles.addBtn,
                    !newCategoryName.trim() && styles.addBtnDisabled
                  ]} 
                  onPress={addCategory}
                  disabled={!newCategoryName.trim()}
                >
                  <Ionicons name="add" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Nouvelle Note */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Nouvelle note</Text>
              <Ionicons name="create" size={20} color="#4A6572" />
            </View>
            
            <View style={styles.newNoteCard}>
              <TextInput
                placeholder="Titre de la note..."
                value={noteTitle}
                onChangeText={setNoteTitle}
                style={[styles.input, styles.noteTitleInput]}
                placeholderTextColor="#999"
              />
              <View style={styles.noteContentContainer}>
                <TextInput
                  placeholder="Écrivez votre note ici..."
                  value={noteContent}
                  onChangeText={setNoteContent}
                  style={[styles.input, styles.noteContentInput]}
                  multiline
                  textAlignVertical="top"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity 
                  style={styles.fullscreenToggle}
                  onPress={openNoteFullscreen}
                >
                  <Ionicons name="expand" size={20} color="#4A6572" />
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={[
                  styles.primaryBtn,
                  (!noteTitle.trim() && !noteContent.trim()) && styles.primaryBtnDisabled
                ]} 
                onPress={addNote}
                disabled={!noteTitle.trim() && !noteContent.trim()}
              >
                <Ionicons name="add-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.primaryBtnText}>Ajouter la note</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Liste des Notes */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Notes dans "{activeCategory ? activeCategory.name : '—'}"
              </Text>
              <Ionicons name="list" size={20} color="#4A6572" />
            </View>

            {activeCategory && activeCategory.notes.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={64} color="#CCC" />
                <Text style={styles.emptyStateTitle}>Aucune note</Text>
                <Text style={styles.emptyStateText}>
                  Commencez par ajouter votre première note dans cette catégorie
                </Text>
              </View>
            ) : (
              <View style={styles.notesGrid}>
                {activeCategory?.notes.map((item, index) => 
                  renderNoteItem({ item, index })
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Navigation */}
      <View style={styles.bottomNav}>
        {[
          { icon: "home-outline", label: "Accueil", route: "/" },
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
              color={item.route === "/notes" ? "#4A6572" : "#666"} 
            />
            <Text 
              style={[
                styles.navText,
                item.route === "/notes" && styles.navTextActive
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>


      {/* Mode plein écran pour nouvelle note */}
      <Modal visible={isNoteFullscreen} animationType="slide">
        <SafeAreaView style={styles.fullscreenContainer}>
          <View style={styles.fullscreenHeader}>
            <TouchableOpacity onPress={closeNoteFullscreen} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#4A6572" />
              <Text style={styles.backButtonText}>Retour</Text>
            </TouchableOpacity>
            <Text style={styles.fullscreenTitle}>Nouvelle note</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.fullscreenContent}>
         
            <TextInput
              placeholder="Écrivez votre note ici..."
              value={noteContent}
              onChangeText={setNoteContent}
              style={[styles.input, styles.fullscreenContentInput]}
              multiline
              textAlignVertical="top"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.fullscreenFooter}>
            <TouchableOpacity 
              style={[
                styles.primaryBtn,
                styles.fullscreenAddBtn,
                (!noteTitle.trim() && !noteContent.trim()) && styles.primaryBtnDisabled
              ]} 
              onPress={() => {
                addNote();
                closeNoteFullscreen();
              }}
              disabled={!noteTitle.trim() && !noteContent.trim()}
            >
              <Ionicons name="add-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.primaryBtnText}>Ajouter la note</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Mode plein écran pour visualisation/édition de note */}
      <Modal visible={isViewNoteFullscreen} animationType="slide">
        <SafeAreaView style={styles.fullscreenContainer}>
          <View style={styles.fullscreenHeader}>
            <TouchableOpacity onPress={closeViewNoteFullscreen} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#4A6572" />
              <Text style={styles.backButtonText}>Retour</Text>
            </TouchableOpacity>
            <Text style={styles.fullscreenTitle}>Modifier la note</Text>
            <TouchableOpacity 
              onPress={saveNoteInFullscreen}
              style={styles.saveButton}
            >
              <Ionicons name="save-outline" size={22} color="#4A6572" />
            </TouchableOpacity>
          </View>

          <View style={styles.fullscreenContent}>
            <TextInput
              placeholder="Titre de la note..."
              value={editingNoteTitle}
              onChangeText={setEditingNoteTitle}
              placeholderTextColor="#999"
            />
            <TextInput
              placeholder="Écrivez votre note ici..."
              value={editingNoteContent}
              onChangeText={setEditingNoteContent}
              style={[styles.input, styles.fullscreenContentInput]}
              multiline
              textAlignVertical="top"
              placeholderTextColor="#999"
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F8FAFD" 
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 20,
    alignItems: "center",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: "800", 
    color: "#2D3748",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#718096",
    fontWeight: "500",
    marginTop: 4,
  },
  scrollContent: { 
    padding: 16,
    paddingBottom: 100,
  },
  section: { 
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#2D3748",
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryScrollContent: {
    paddingHorizontal: 4,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginRight: 10,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    minWidth: 100,
  },
  categoryChipActive: {
    backgroundColor: "#4A6572",
    transform: [{ scale: 1.05 }],
  },
  categoryColor: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  categoryText: { 
    color: "#2D3748", 
    fontWeight: "600",
    fontSize: 13,
    flex: 1,
  },
  categoryTextActive: { 
    color: "#fff", 
    fontWeight: "700" 
  },
  noteCount: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 6,
  },
  noteCountText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  addCategoryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  addCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  addCategoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A6572',
    marginLeft: 6,
  },
  addCategoryRow: { 
    flexDirection: "row", 
    alignItems: "center" 
  },
  input: {
    flex: 1,
    backgroundColor: "#F7FAFC",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    fontSize: 15,
    color: '#2D3748',
  },
  addBtn: {
    marginLeft: 10,
    backgroundColor: "#4A6572",
    padding: 12,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnDisabled: {
    backgroundColor: '#CBD5E0',
  },
  newNoteCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  noteTitleInput: {
    marginBottom: 10,
  },
  noteContentContainer: {
    position: 'relative',
  },
  noteContentInput: {
    height: 100,
    textAlignVertical: "top",
    fontSize: 15,
    lineHeight: 22,
    paddingBottom: 40,
  },
  fullscreenToggle: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: '#F7FAFC',
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    backgroundColor: "#4A6572",
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryBtnDisabled: {
    backgroundColor: '#CBD5E0',
  },
  primaryBtnText: { 
    color: "#fff", 
    fontWeight: "700",
    fontSize: 15,
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4A6572',
    marginTop: 12,
    marginBottom: 6,
  },
  emptyStateText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 18,
  },
  noteItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#4A6572',
    flexDirection: 'row',
  },
  noteContentArea: {
    flex: 1,
    padding: 16,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  noteTitle: { 
    fontSize: 16, 
    fontWeight: "700",
    color: '#2D3748',
    flex: 1,
  },
  noteContent: { 
    color: "#4A5568", 
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  noteContentEmpty: { 
    color: "#A0AEC0", 
    fontStyle: "italic",
    marginBottom: 8,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteDate: { 
    fontSize: 11, 
    color: "#718096",
    fontWeight: '500',
  },
  noteActions: {
    flexDirection: 'column',
    justifyContent: 'center',
    padding: 12,
    paddingLeft: 0,
    gap: 8,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  editBtn: {
    backgroundColor: "#48BB78",
  },
  deleteBtn: {
    backgroundColor: "#F56565",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navItem: { 
    alignItems: "center",
    paddingHorizontal: 10,
  },
  navText: { 
    fontSize: 11, 
    color: "#666", 
    marginTop: 4,
    fontWeight: '500',
  },
  navTextActive: {
    color: "#4A6572",
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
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
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalInput: {
    margin: 20,
    marginBottom: 0,
    marginTop: 16,
  },
  modalTextArea: {
    height: 120,
    textAlignVertical: "top",
    margin: 20,
    marginTop: 16,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    paddingTop: 16,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },
  modalBtnCancel: {
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modalBtnCancelText: {
    color: '#4A5568',
    fontWeight: '600',
  },
  modalBtnSave: {
    backgroundColor: "#4A6572",
  },
  modalBtnSaveText: {
    color: "#fff",
    fontWeight: "700",
  },
  // Styles pour le mode plein écran
  fullscreenContainer: {
    flex: 1,
    backgroundColor: '#F8FAFD',
  },
  fullscreenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#4A6572',
    fontWeight: '600',
    marginLeft: 4,
  },
  fullscreenTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  saveButton: {
    padding: 4,
  },
  fullscreenContent: {
    flex: 1,
    padding: 16,
  },
  fullscreenTitleInput: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    padding: 16,
  },
  fullscreenContentInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    padding: 16,
    textAlignVertical: 'top',
  },
  fullscreenFooter: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  fullscreenAddBtn: {
    marginTop: 0,
  },
});