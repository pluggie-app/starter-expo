import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { z } from "zod";
import { pluggie } from "../../lib/pluggie";
import { useSession } from "../../lib/session";

const Todo = z.looseObject({ id: z.string(), title: z.string(), done: z.boolean().optional() });
const todos = pluggie.collection("todos", Todo);

export default function Home() {
  const { user } = useSession();
  const [items, setItems] = useState<z.infer<typeof Todo>[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fail = (cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause));
  const load = useCallback(() => todos.list().then((page) => setItems(page.items), fail), []);

  useEffect(() => {
    void load();
    // The change feed needs streamed response bodies; without them the list refreshes on add.
    if (typeof ReadableStream === "undefined") return;
    return todos.subscribe(() => void load(), { onError: fail });
  }, [load]);

  async function add() {
    if (user === null || title.trim() === "") return;
    try {
      await todos.create({ title: title.trim(), done: false, owner: user.id });
      setTitle("");
      await load();
    } catch (cause) {
      fail(cause);
    }
  }

  return (
    <View style={styles.page}>
      <View style={styles.row}>
        <Text style={styles.title}>{user?.email}</Text>
        <Pressable accessibilityRole="button" onPress={() => void pluggie.auth.signOut()}>
          <Text>Sign out</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="New todo"
          placeholder="Add a todo"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={() => void add()}
          style={[styles.input, styles.grow]}
        />
        <Pressable accessibilityRole="button" onPress={() => void add()}>
          <Text>Add</Text>
        </Pressable>
      </View>
      {error !== null && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text>No todos yet.</Text>}
        renderItem={({ item }) => (
          <Text style={styles.item}>
            {item.done ? "✓ " : ""}
            {item.title}
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, gap: 12, padding: 24, paddingTop: 56 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1 },
  title: { flex: 1, fontSize: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#c8c8c8", borderRadius: 8, padding: 12, fontSize: 16 },
  item: { paddingVertical: 8, fontSize: 16 },
  error: { color: "#b00020" },
});
