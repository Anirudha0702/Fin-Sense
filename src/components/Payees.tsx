import type { Payee } from "@/database/schemas/payee";
import { useTheme } from "@/hooks/useTheme";
import { payeeService } from "@/services/payee";
import type { UpiPaymentDetails } from "@/utils";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

const AVATAR_SIZE = 72;
const GRID_GAP = 16;
const MENU_WIDTH = 200;

const getInitials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

export default function Payees() {
  const { colors } = useTheme();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { data: payees } = useLiveQuery(payeeService.getAllPayeesQuery());
  const [selected, setSelected] = useState<{ payee: Payee; x: number; y: number } | null>(null);
  const [editing, setEditing] = useState<Payee | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const columns = Math.max(1, Math.floor((width - 40 + GRID_GAP) / (AVATAR_SIZE + GRID_GAP)));

  const openPayment = (payee: Payee) => {
    const uri = new URL("upi://pay");
    uri.searchParams.set("pa", payee.upiId);
    uri.searchParams.set("pn", payee.name);
    uri.searchParams.set("cu", "INR");
    const payment: UpiPaymentDetails = {
      upiId: payee.upiId,
      name: payee.name,
      amount: null,
      currency: "INR",
      note: null,
      transactionRef: null,
      merchantCode: null,
      rawUri: uri.toString(),
    };
    router.navigate({ pathname: "/PayModal", params: { paymentData: JSON.stringify(payment) } });
  };

  const editPayee = (payee: Payee) => {
    setEditing(payee);
    setSelected(null);
    setDisplayName(payee.displayName || payee.name);
    setError("");
  };

  const deletePayee = async () => {
    if (!selected || saving) return;
    setSaving(true);
    setError("");
    try {
      await payeeService.deletePayee(selected.payee.id);
      setSelected(null);
    } catch {
      setError("Could not delete this payee. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const saveName = async () => {
    if (!editing || saving) return;
    if (!displayName.trim()) {
      setError("Enter a display name.");
      return;
    }
    setSaving(true);
    try {
      await payeeService.updateDisplayName(editing.id, displayName);
      setEditing(null);
    } catch {
      setError("Could not save the display name. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!payees?.length) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: 20 }}>Payees</Text>
      <FlatList
        key={columns}
        data={payees}
        numColumns={columns}
        keyExtractor={(item) => item.id.toString()}
        columnWrapperStyle={columns > 1 ? { gap: GRID_GAP } : undefined}
        contentContainerStyle={{ gap: GRID_GAP, paddingBottom: 20 }}
        renderItem={({ item }) => {
          const name = item.displayName || item.name;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${name}, ${item.upiId}`}
              accessibilityHint="Tap to pay. Long press for payee options."
              onPress={() => openPayment(item)}
              onLongPress={(event) => {
                setError("");
                setSelected({ payee: item, x: event.nativeEvent.pageX, y: event.nativeEvent.pageY });
              }}
              style={({ pressed }) => ({ width: AVATAR_SIZE, alignItems: "center", gap: 6, opacity: pressed ? 0.6 : 1 })}
            >
              <View style={{ width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, backgroundColor: colors.insight, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 20, fontWeight: "600", color: colors.secondary }}>{getInitials(name)}</Text>
              </View>
              <Text numberOfLines={2} ellipsizeMode="tail" style={{ width: AVATAR_SIZE, textAlign: "center", fontSize: 14, fontWeight: "600", color: colors.text }}>{name}</Text>
            </Pressable>
          );
        }}
      />
      <Modal visible={selected !== null || editing !== null} transparent animationType="fade" onRequestClose={() => { if (!saving) { setEditing(null); setSelected(null); } }}>
        {selected && !editing ? (
          <View style={{ flex: 1 }}>
            <Pressable accessibilityLabel="Close payee menu" accessibilityRole="button" onPress={() => { if (!saving) setSelected(null); }} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(0,0,0,0.25)" }} />
            <View style={{ position: "absolute", left: Math.max(12, Math.min(selected.x - MENU_WIDTH / 2, width - MENU_WIDTH - 12)), top: Math.max(12, Math.min(selected.y + 8, height - 210)), width: Math.min(MENU_WIDTH, width - 24), backgroundColor: colors.card, borderRadius: 12, paddingVertical: 8, elevation: 6, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }}>
              <Text numberOfLines={1} style={{ color: colors.textSecondary, paddingHorizontal: 16, paddingVertical: 8, fontWeight: "600" }}>{selected.payee.displayName || selected.payee.name}</Text>
              <Pressable accessibilityRole="button" disabled={saving} onPress={() => editPayee(selected.payee)} style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <Text style={{ color: colors.text, fontSize: 16 }}>Edit name</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={saving} onPress={deletePayee} style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <Text style={{ color: colors.error, fontSize: 16 }}>{saving ? "Deleting…" : "Delete payee"}</Text>
              </Pressable>
              {!!error && <Text accessibilityRole="alert" style={{ color: colors.error, paddingHorizontal: 16 }}>{error}</Text>}
            </View>
          </View>
        ) : editing ? (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, gap: 16 }}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>Edit display name</Text>
            <Text style={{ color: colors.textSecondary }}>{editing?.upiId}</Text>
            <TextInput
              accessibilityLabel="Display name"
              value={displayName}
              onChangeText={(value) => { setDisplayName(value); setError(""); }}
              autoFocus
              maxLength={100}
              editable={!saving}
              returnKeyType="done"
              onSubmitEditing={saveName}
              style={{ color: colors.text, backgroundColor: colors.input, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 12 }}
            />
            {!!error && <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text>}
            <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 12 }}>
              <Pressable disabled={saving} onPress={() => setEditing(null)} style={{ padding: 12 }}><Text style={{ color: colors.textSecondary }}>Cancel</Text></Pressable>
              <Pressable disabled={saving} onPress={saveName} style={{ padding: 12, backgroundColor: colors.accent, borderRadius: 8, opacity: saving ? 0.5 : 1 }}><Text style={{ color: "#FFFFFF", fontWeight: "700" }}>{saving ? "Saving…" : "Save"}</Text></Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
        ) : null}
      </Modal>
    </View>
  );
}
