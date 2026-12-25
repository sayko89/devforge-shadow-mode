import React from "react";
import { ScrollView, StyleSheet, Text, View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { TaskStatus } from "../types";
import { TaskItem } from "../components/tasks/TaskItem";
import { PRIORITY_ORDER, UI_SPACING } from "../constants/theme";

export const TasksScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { tasks: allTasks } = useAppStore();
  const { uiConfig } = useConfigStore();

  const tasks = uiConfig.tasks.sortByPriority
    ? [...allTasks].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    : allTasks;

  const isKanban = uiConfig.tasks.viewMode === "kanban";

  const renderList = () => (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <TaskItem task={item} />}
      contentContainerStyle={{ paddingBottom: insets.bottom + UI_SPACING.xl }}
    />
  );

  const renderKanban = () => {
    const columns: TaskStatus[] = ["todo", "in_progress", "review", "done"];
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {columns.map((col) => (
          <View key={col} style={styles.kanbanColumn}>
            <View style={[styles.columnHeader, { borderBottomColor: colors.primary }]}>
              <Text style={[styles.columnTitle, { color: colors.primary }]}>
                {col.toUpperCase().replace("_", " ")} ({tasks.filter((t) => t.status === col).length})
              </Text>
            </View>
            <ScrollView style={styles.columnScroll}>
              {tasks.filter(t => t.status === col).map(task => (
                <TaskItem key={task.id} task={task} />
              ))}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + UI_SPACING.lg }]}>
        <Text style={[styles.title, { color: colors.primary }]}>SPRINT BACKLOG</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {isKanban ? "BOARD VIEW" : "LIST VIEW"} ACTIVE{uiConfig.tasks.sortByPriority ? " / BY PRIORITY" : ""}
        </Text>
      </View>
      <View style={styles.content}>
        {isKanban ? renderKanban() : renderList()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: UI_SPACING.lg,
    marginBottom: UI_SPACING.md,
  },
  title: {
    fontFamily: "SpaceMonoBold",
    fontSize: 24,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: UI_SPACING.md,
  },
  kanbanColumn: {
    width: 280,
    marginRight: UI_SPACING.md,
  },
  columnHeader: {
    paddingVertical: UI_SPACING.sm,
    borderBottomWidth: 2,
    marginBottom: UI_SPACING.md,
  },
  columnTitle: {
    fontFamily: "SpaceMonoBold",
    fontSize: 12,
    letterSpacing: 1,
  },
  columnScroll: {
    flex: 1,
  },
});
