import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Payment = {
    id: string;
    title: string;
    amount: string;
    dueDate: string;
    status: 'paid' | 'pending' | 'overdue';
    type: 'tuition' | 'registration' | 'library' | 'other';
};

export default function PaymentsScreen() {
    const router = useRouter();
    
    const [payments, setPayments] = useState<Payment[]>([
        {
            id: '1',
            title: 'Frais de scolarité',
            amount: '450 000 FCFA',
            dueDate: '15 Sept 2024',
            status: 'pending',
            type: 'tuition'
        },
        {
            id: '2',
            title: 'Frais d\'inscription',
            amount: '75 000 FCFA',
            dueDate: '05 Sept 2024',
            status: 'paid',
            type: 'registration'
        },
        {
            id: '3',
            title: 'Frais de bibliothèque',
            amount: '25 000 FCFA',
            dueDate: '10 Août 2024',
            status: 'overdue',
            type: 'library'
        },
        {
            id: '4',
            title: 'Frais de laboratoire',
            amount: '50 000 FCFA',
            dueDate: '30 Sept 2024',
            status: 'pending',
            type: 'other'
        },
    ]);

    const [showAddModal, setShowAddModal] = useState(false);
    const [newPayment, setNewPayment] = useState({
        title: '',
        amount: '',
        dueDate: '',
        type: 'tuition' as Payment['type']
    });

    const getStatusColor = (status: Payment['status']) => {
        switch (status) {
            case 'paid': return '#1DD1A1';
            case 'pending': return '#FF9F43';
            case 'overdue': return '#FF6B6B';
            default: return '#718096';
        }
    };

    const getStatusText = (status: Payment['status']) => {
        switch (status) {
            case 'paid': return 'Payé';
            case 'pending': return 'En attente';
            case 'overdue': return 'En retard';
            default: return 'Inconnu';
        }
    };

    const getTypeIcon = (type: Payment['type']) => {
        switch (type) {
            case 'tuition': return 'school';
            case 'registration': return 'document-text';
            case 'library': return 'library';
            case 'other': return 'card';
            default: return 'card';
        }
    };

    const markAsPaid = (id: string) => {
        setPayments(prev => 
            prev.map(payment => 
                payment.id === id ? { ...payment, status: 'paid' } : payment
            )
        );
        Alert.alert("Succès", "Paiement marqué comme payé");
    };

    const addPayment = () => {
        if (!newPayment.title || !newPayment.amount || !newPayment.dueDate) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs");
            return;
        }

        const payment: Payment = {
            id: Date.now().toString(),
            title: newPayment.title,
            amount: newPayment.amount,
            dueDate: newPayment.dueDate,
            status: 'pending',
            type: newPayment.type
        };

        setPayments(prev => [payment, ...prev]);
        setNewPayment({ title: '', amount: '', dueDate: '', type: 'tuition' });
        setShowAddModal(false);
        Alert.alert("Succès", "Paiement ajouté avec succès");
    };

    const deletePayment = (id: string) => {
        Alert.alert(
            "Supprimer le paiement",
            "Êtes-vous sûr de vouloir supprimer ce paiement ?",
            [
                { text: "Annuler", style: "cancel" },
                { 
                    text: "Supprimer", 
                    style: "destructive",
                    onPress: () => {
                        setPayments(prev => prev.filter(payment => payment.id !== id));
                    }
                }
            ]
        );
    };

    const getTotalPending = () => {
        return payments
            .filter(p => p.status === 'pending')
            .reduce((total, p) => total + parseInt(p.amount.replace(/\D/g, '')), 0)
            .toLocaleString() + ' FCFA';
    };

    const getTotalOverdue = () => {
        return payments
            .filter(p => p.status === 'overdue')
            .reduce((total, p) => total + parseInt(p.amount.replace(/\D/g, '')), 0)
            .toLocaleString() + ' FCFA';
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Paiements</Text>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => setShowAddModal(true)}
                >
                    <Ionicons name="add" size={24} color="#4A6572" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Résumé */}
                <View style={styles.summarySection}>
                    <Text style={styles.sectionTitle}>Résumé des paiements</Text>
                    <View style={styles.summaryCards}>
                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryAmount}>{getTotalPending()}</Text>
                            <Text style={styles.summaryLabel}>En attente</Text>
                        </View>
                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryAmount}>{getTotalOverdue()}</Text>
                            <Text style={styles.summaryLabel}>En retard</Text>
                        </View>
                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryAmount}>{payments.filter(p => p.status === 'paid').length}</Text>
                            <Text style={styles.summaryLabel}>Payés</Text>
                        </View>
                    </View>
                </View>

                {/* Liste des paiements */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Mes paiements</Text>

                    {payments.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="card" size={48} color="#CBD5E0" />
                            <Text style={styles.emptyStateTitle}>Aucun paiement</Text>
                            <Text style={styles.emptyStateSubtitle}>
                                Ajoutez vos premiers paiements académiques
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.paymentsList}>
                            {payments.map((payment) => (
                                <View
                                    key={payment.id}
                                    style={styles.paymentItem}
                                >
                                    <View style={styles.paymentIcon}>
                                        <Ionicons 
                                            name={getTypeIcon(payment.type)} 
                                            size={20} 
                                            color="#4A6572" 
                                        />
                                    </View>
                                    <View style={styles.paymentContent}>
                                        <Text style={styles.paymentTitle}>
                                            {payment.title}
                                        </Text>
                                        <Text style={styles.paymentAmount}>
                                            {payment.amount}
                                        </Text>
                                        <Text style={styles.paymentDate}>
                                            Échéance: {payment.dueDate}
                                        </Text>
                                    </View>
                                    <View style={styles.paymentActions}>
                                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(payment.status) }]}>
                                            <Text style={styles.statusText}>
                                                {getStatusText(payment.status)}
                                            </Text>
                                        </View>
                                        {payment.status !== 'paid' && (
                                            <TouchableOpacity 
                                                style={styles.payButton}
                                                onPress={() => markAsPaid(payment.id)}
                                            >
                                                <Ionicons name="checkmark" size={16} color="#1DD1A1" />
                                            </TouchableOpacity>
                                        )}
                                        <TouchableOpacity 
                                            style={styles.deleteButton}
                                            onPress={() => deletePayment(payment.id)}
                                        >
                                            <Ionicons name="trash" size={16} color="#CBD5E0" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                {/* Instructions */}
                <View style={styles.infoSection}>
                    <Text style={styles.infoTitle}>💡 Comment utiliser</Text>
                    <Text style={styles.infoText}>
                        • Ajoutez tous vos paiements académiques{"\n"}
                        • Marquez-les comme payés une fois réglés{"\n"}
                        • Consultez les montants en attente{"\n"}
                        • Ne manquez plus aucune échéance
                    </Text>
                </View>
            </ScrollView>

            {/* Modal d'ajout */}
            <Modal visible={showAddModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nouveau paiement</Text>
                            <TouchableOpacity onPress={() => setShowAddModal(false)}>
                                <Ionicons name="close" size={24} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalForm}>
                            <Text style={styles.inputLabel}>Type de paiement</Text>
                            <View style={styles.typeButtons}>
                                {['tuition', 'registration', 'library', 'other'].map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[
                                            styles.typeButton,
                                            newPayment.type === type && styles.typeButtonSelected
                                        ]}
                                        onPress={() => setNewPayment(prev => ({ ...prev, type: type as Payment['type'] }))}
                                    >
                                        <Text style={[
                                            styles.typeButtonText,
                                            newPayment.type === type && styles.typeButtonTextSelected
                                        ]}>
                                            {type === 'tuition' && 'Scolarité'}
                                            {type === 'registration' && 'Inscription'}
                                            {type === 'library' && 'Bibliothèque'}
                                            {type === 'other' && 'Autre'}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.inputLabel}>Titre</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: Frais de scolarité semestre 1"
                                value={newPayment.title}
                                onChangeText={(text) => setNewPayment(prev => ({ ...prev, title: text }))}
                            />

                            <Text style={styles.inputLabel}>Montant</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: 450 000 FCFA"
                                value={newPayment.amount}
                                onChangeText={(text) => setNewPayment(prev => ({ ...prev, amount: text }))}
                                keyboardType="numeric"
                            />

                            <Text style={styles.inputLabel}>Date d'échéance</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: 15 Sept 2024"
                                value={newPayment.dueDate}
                                onChangeText={(text) => setNewPayment(prev => ({ ...prev, dueDate: text }))}
                            />

                            <TouchableOpacity style={styles.addPaymentButton} onPress={addPayment}>
                                <Text style={styles.addPaymentButtonText}>Ajouter le paiement</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: { 
        fontSize: 20, 
        fontWeight: "700", 
        color: "#2D3748",
    },
    addButton: {
        padding: 8,
    },
    scrollView: {
        flex: 1,
        padding: 16,
    },
    summarySection: {
        marginBottom: 16,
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
    summaryCards: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    summaryCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 4,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    summaryAmount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 4,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#718096',
        fontWeight: '500',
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
    paymentsList: {
        gap: 12,
    },
    paymentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#F7FAFC',
        borderRadius: 8,
    },
    paymentIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    paymentContent: {
        flex: 1,
    },
    paymentTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 2,
    },
    paymentAmount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#4A6572',
        marginBottom: 2,
    },
    paymentDate: {
        fontSize: 12,
        color: '#718096',
    },
    paymentActions: {
        alignItems: 'flex-end',
        gap: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    payButton: {
        padding: 6,
        backgroundColor: 'rgba(29, 209, 161, 0.1)',
        borderRadius: 4,
    },
    deleteButton: {
        padding: 6,
    },
    infoSection: {
        backgroundColor: 'rgba(74, 101, 114, 0.1)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#718096',
        lineHeight: 20,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    modalForm: {
        gap: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 4,
    },
    typeButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    typeButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#F7FAFC',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    typeButtonSelected: {
        backgroundColor: '#4A6572',
        borderColor: '#4A6572',
    },
    typeButtonText: {
        fontSize: 12,
        color: '#718096',
        fontWeight: '500',
    },
    typeButtonTextSelected: {
        color: '#FFFFFF',
    },
    input: {
        backgroundColor: '#F7FAFC',
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        fontSize: 16,
    },
    addPaymentButton: {
        backgroundColor: '#4A6572',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    addPaymentButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});