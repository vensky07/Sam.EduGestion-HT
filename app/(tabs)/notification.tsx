import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsScreen() {
    const router = useRouter();
    
    const [notifications, setNotifications] = useState([
        {
            id: '1',
            title: 'Paiement bientôt dû',
            message: 'Frais de scolarité - 3 jours restants',
            time: 'Demain',
            read: false,
            source: 'paiements'
        },
        {
            id: '2',
            title: 'Cours bientôt',
            message: 'Mathématiques commence dans 45min',
            time: 'Aujourd\'hui',
            read: false,
            source: 'emploi du temps'
        },
        {
            id: '3',
            title: 'Paiement confirmé',
            message: 'Frais d\'inscription payé',
            time: 'Hier',
            read: true,
            source: 'paiements'
        },
        {
            id: '4',
            title: 'Cours annulé',
            message: 'Physique de demain est annulé',
            time: 'Il y a 2 jours',
            read: true,
            source: 'emploi du temps'
        }
    ]);

    const markAsRead = (id: string) => {
        setNotifications(prev => 
            prev.map(notif => 
                notif.id === id ? { ...notif, read: true } : notif
            )
        );
    };

    const deleteNotification = (id: string) => {
        setNotifications(prev => prev.filter(notif => notif.id !== id));
    };

    const getUnreadCount = () => {
        return notifications.filter(notif => !notif.read).length;
    };

    const navigateToSource = (source: string) => {
        if (source === 'paiements') {
            router.push('/(tabs)/paiement');
        } else if (source === 'emploi du temps') {
            router.push('/(tabs)/EmploiTemps');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Notifications</Text>
                {getUnreadCount() > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{getUnreadCount()}</Text>
                    </View>
                )}
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Liste des notifications */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Vos alertes</Text>

                    {notifications.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="notifications-off" size={48} color="#CBD5E0" />
                            <Text style={styles.emptyStateTitle}>Aucune notification</Text>
                            <Text style={styles.emptyStateSubtitle}>
                                Vous serez alerté pour vos paiements et cours
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.notificationsList}>
                            {notifications.map((notification) => (
                                <View
                                    key={notification.id}
                                    style={[
                                        styles.notificationItem,
                                        !notification.read && styles.notificationUnread
                                    ]}
                                >
                                    <View style={styles.notificationContent}>
                                        <Text style={styles.notificationTitle}>
                                            {notification.title}
                                        </Text>
                                        <Text style={styles.notificationMessage}>
                                            {notification.message}
                                        </Text>
                                        <View style={styles.notificationFooter}>
                                            <Text style={styles.notificationTime}>
                                                {notification.time}
                                            </Text>
                                            <Text style={styles.notificationSource}>
                                                {notification.source}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.notificationActions}>
                                        {!notification.read && (
                                            <TouchableOpacity 
                                                style={styles.readButton}
                                                onPress={() => markAsRead(notification.id)}
                                            >
                                                <Ionicons name="checkmark" size={16} color="#4A6572" />
                                            </TouchableOpacity>
                                        )}
                                        <TouchableOpacity 
                                            style={styles.deleteButton}
                                            onPress={() => deleteNotification(notification.id)}
                                        >
                                            <Ionicons name="close" size={16} color="#CBD5E0" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                {/* Actions rapides */}
                <View style={styles.actionsSection}>
                    <Text style={styles.sectionTitle}>Accès rapide</Text>
                    <View style={styles.actionsGrid}>
                        <TouchableOpacity 
                            style={styles.actionButton}
                            onPress={() => router.push('/(tabs)/paiement')}
                        >
                            <Ionicons name="card" size={24} color="#4A6572" />
                            <Text style={styles.actionText}>Paiements</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            style={styles.actionButton}
                            onPress={() => router.push('/(tabs)/EmploiTemps')}
                        >
                            <Ionicons name="calendar" size={24} color="#4A6572" />
                            <Text style={styles.actionText}>Emploi du temps</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: "#F8FAFD" 
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: { 
        fontSize: 20, 
        fontWeight: "700", 
        color: "#2D3748",
        marginRight: 8,
    },
    badge: {
        backgroundColor: '#FF6B6B',
        borderRadius: 12,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    scrollView: {
        flex: 1,
        padding: 16,
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 16,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    emptyStateTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginTop: 12,
        marginBottom: 8,
    },
    emptyStateSubtitle: {
        fontSize: 14,
        color: '#718096',
        textAlign: 'center',
        lineHeight: 20,
    },
    notificationsList: {
        gap: 12,
    },
    notificationItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 12,
        backgroundColor: '#F7FAFC',
        borderRadius: 8,
    },
    notificationUnread: {
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        borderLeftWidth: 3,
        borderLeftColor: '#4A6572',
    },
    notificationContent: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 4,
    },
    notificationMessage: {
        fontSize: 13,
        color: '#718096',
        lineHeight: 16,
        marginBottom: 8,
    },
    notificationFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    notificationTime: {
        fontSize: 12,
        color: '#A0AEC0',
    },
    notificationSource: {
        fontSize: 11,
        color: '#4A6572',
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    notificationActions: {
        flexDirection: 'row',
        gap: 8,
        marginLeft: 8,
    },
    readButton: {
        padding: 6,
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        borderRadius: 4,
    },
    deleteButton: {
        padding: 6,
    },
    actionsSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    actionsGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        alignItems: 'center',
        padding: 16,
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        borderRadius: 8,
        gap: 8,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4A6572',
        textAlign: 'center',
    },
});