import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STORAGE_KEY = "@edugestion_timetable_v1";

export default function EmploiTempsScreen() {
  const router = useRouter();
  
  const [schedule, setSchedule] = useState([]);
  const [selectedDay, setSelectedDay] = useState("Lundi");
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // États pour le formulaire
  const [courseTitle, setCourseTitle] = useState("");
  const [courseTeacher, setCourseTeacher] = useState("");
  const [courseRoom, setCourseRoom] = useState("");
  const [courseStartTime, setCourseStartTime] = useState("08:00");
  const [courseEndTime, setCourseEndTime] = useState("09:00");
  const [courseDay, setCourseDay] = useState("Lundi");
  const [courseColor, setCourseColor] = useState("#4A6572");

  const days = ["Dimanche ", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const timeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
  const colors = ["#4A6572", "#FF6B6B", "#48DBFB", "#1DD1A1", "#F368E0", "#FF9F43"];

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setSchedule(JSON.parse(stored));
    } catch (error) {
      console.error("Erreur chargement:", error);
    }
  };

  const saveSchedule = async (newSchedule) => {
    try {
      setSchedule(newSchedule);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSchedule));
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
    }
  };

  const addCourse = () => {
    if (!courseTitle.trim()) {
      Alert.alert("Erreur", "Titre du cours requis");
      return;
    }

    const newCourse = {
      id: Date.now().toString(),
      title: courseTitle,
      teacher: courseTeacher,
      room: courseRoom,
      startTime: courseStartTime,
      endTime: courseEndTime,
      day: courseDay,
      color: courseColor,
    };

    saveSchedule([...schedule, newCourse]);
    resetForm();
    setIsAddModalVisible(false);
  };

  const deleteCourse = (courseId) => {
    Alert.alert("Supprimer", "Supprimer ce cours ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => {
          saveSchedule(schedule.filter(course => course.id !== courseId));
          setIsViewModalVisible(false);
        },
      },
    ]);
  };

  const resetForm = () => {
    setCourseTitle("");
    setCourseTeacher("");
    setCourseRoom("");
    setCourseStartTime("08:00");
    setCourseEndTime("09:00");
    setCourseColor("#4A6572");
  };

  const getCoursesForDay = (day) => {
    return schedule.filter(course => course.day === day)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const renderTimeSlot = (time) => {
    const course = getCoursesForDay(selectedDay).find(c => c.startTime === time);

    return (
      <View key={time} style={styles.timeSlot}>
        <Text style={styles.timeText}>{time}</Text>
        <View style={styles.timeLine} />
        {course ? (
          <TouchableOpacity
            style={[styles.courseBlock, { backgroundColor: course.color }]}
            onPress={() => {
              setSelectedCourse(course);
              setIsViewModalVisible(true);
            }}
          >
            <Text style={styles.courseTitle} numberOfLines={1}>{course.title}</Text>
            <Text style={styles.courseRoom} numberOfLines={1}>{course.room}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.emptySlot}
            onPress={() => {
              setCourseDay(selectedDay);
              setCourseStartTime(time);
              setIsAddModalVisible(true);
            }}
          >
            <Ionicons name="add" size={16} color="#CBD5E0" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emploi du Temps</Text>
      </View>

      <View style={styles.content}>
        {/* Sélecteur de jours */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysSelector}>
          {days.map(day => (
            <TouchableOpacity
              key={day}
              style={[styles.dayChip, selectedDay === day && styles.dayChipActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>
                {day}
              </Text>
              <Text style={styles.courseCount}>{getCoursesForDay(day).length}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Grille horaire */}
        <ScrollView style={styles.scheduleGrid}>
          {timeSlots.map(renderTimeSlot)}
        </ScrollView>

        {/* Bouton d'ajout */}
        <TouchableOpacity style={styles.fab} onPress={() => setIsAddModalVisible(true)}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Navigation */}
      <View style={styles.bottomNav}>
        {["home-outline", "calendar", "person-outline"].map((icon, index) => (
          <TouchableOpacity key={icon} style={styles.navItem} onPress={() => router.push(index === 0 ? "/" : index === 1 ? "/EmploiTemps" : "/profil")}>
            <Ionicons name={icon} size={22} color={index === 1 ? "#4A6572" : "#666"} />
            <Text style={[styles.navText, index === 1 && styles.navTextActive]}>
              {index === 0 ? "Accueil" : index === 1 ? "Empoi du Temps" : "Profil"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Modal d'ajout */}
      <Modal visible={isAddModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouveau Cours</Text>
              <TouchableOpacity onPress={() => setIsAddModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <TextInput placeholder="Titre du cours *" value={courseTitle} onChangeText={setCourseTitle} style={styles.input} />
              <TextInput placeholder="Enseignant" value={courseTeacher} onChangeText={setCourseTeacher} style={styles.input} />
              <TextInput placeholder="Salle" value={courseRoom} onChangeText={setCourseRoom} style={styles.input} />

              <View style={styles.timeRow}>
                <TextInput value={courseStartTime} onChangeText={setCourseStartTime} style={[styles.input, styles.timeInput]} />
                <TextInput value={courseEndTime} onChangeText={setCourseEndTime} style={[styles.input, styles.timeInput]} />
              </View>

              <Text style={styles.sectionTitle}>Jour</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.daysRow}>
                  {days.map(day => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayOption, courseDay === day && styles.dayOptionActive]}
                      onPress={() => setCourseDay(day)}
                    >
                      <Text style={[styles.dayOptionText, courseDay === day && styles.dayOptionTextActive]}>{day}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.sectionTitle}>Couleur</Text>
              <View style={styles.colorsGrid}>
                {colors.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorOption, { backgroundColor: color }, courseColor === color && styles.colorOptionActive]}
                    onPress={() => setCourseColor(color)}
                  >
                    {courseColor === color && <Ionicons name="checkmark" size={16} color="#FFF" />}
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity 
                style={[styles.primaryBtn, !courseTitle.trim() && styles.primaryBtnDisabled]} 
                onPress={addCourse}
                disabled={!courseTitle.trim()}
              >
                <Text style={styles.primaryBtnText}>Ajouter</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de visualisation */}
      <Modal visible={isViewModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCourse && (
              <>
                <View style={[styles.courseHeader, { backgroundColor: selectedCourse.color }]}>
                  <Text style={styles.courseHeaderTitle}>{selectedCourse.title}</Text>
                  <Text style={styles.courseHeaderTime}>{selectedCourse.startTime} - {selectedCourse.endTime}</Text>
                </View>

                <View style={styles.courseDetails}>
                  <DetailItem icon="person" text={selectedCourse.teacher || "Non spécifié"} />
                  <DetailItem icon="business" text={selectedCourse.room || "Non spécifié"} />
                  <DetailItem icon="calendar" text={selectedCourse.day} />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.modalBtn, styles.secondaryBtn]} onPress={() => setIsViewModalVisible(false)}>
                    <Text style={styles.secondaryBtnText}>Fermer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalBtn, styles.dangerBtn]} onPress={() => deleteCourse(selectedCourse.id)}>
                    <Ionicons name="trash" size={18} color="#FFF" />
                    <Text style={styles.dangerBtnText}>Supprimer</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Composant pour les détails
const DetailItem = ({ icon, text }) => (
  <View style={styles.detailItem}>
    <Ionicons name={icon} size={20} color="#4A6572" />
    <Text style={styles.detailText}>{text}</Text>
  </View>
);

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
  content: {
    flex: 1,
    padding: 16,
  },
  daysSelector: {
    marginBottom: 20,
  },
  dayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dayChipActive: {
    backgroundColor: "#4A6572",
  },
  dayText: {
    color: "#2D3748",
    fontWeight: "600",
    fontSize: 14,
    marginRight: 6,
  },
  dayTextActive: {
    color: "#fff",
  },
  courseCount: {
    color: '#4A6572',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  scheduleGrid: {
    flex: 1,
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    height: 50,
  },
  timeText: {
    width: 50,
    fontSize: 12,
    fontWeight: '600',
    color: '#4A5568',
  },
  timeLine: {
    width: 1,
    height: '100%',
    backgroundColor: '#E2E8F0',
    marginHorizontal: 12,
  },
  courseBlock: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  courseTitle: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  courseRoom: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 10,
  },
  emptySlot: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4A6572',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
  },
  modalForm: {
    padding: 16,
  },
  input: {
    backgroundColor: "#F7FAFC",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    fontSize: 14,
    color: '#2D3748',
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
    marginTop: 8,
  },
  daysRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dayOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  dayOptionActive: {
    backgroundColor: '#4A6572',
    borderColor: '#4A6572',
  },
  dayOptionText: {
    color: '#4A5568',
    fontWeight: '500',
    fontSize: 12,
  },
  dayOptionTextActive: {
    color: '#FFF',
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    margin: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionActive: {
    borderWidth: 2,
    borderColor: '#2D3748',
  },
  primaryBtn: {
    backgroundColor: "#4A6572",
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnDisabled: {
    backgroundColor: '#CBD5E0',
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  courseHeader: {
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  courseHeaderTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  courseHeaderTime: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
  },
  courseDetails: {
    padding: 20,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#2D3748',
    marginLeft: 10,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  secondaryBtn: {
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  secondaryBtnText: {
    color: '#4A5568',
    fontWeight: '600',
  },
  dangerBtn: {
    backgroundColor: "#F56565",
  },
  dangerBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
});