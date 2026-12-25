import React, { useState, useRef, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useAppStore } from "../store/useAppStore";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { ScanlineOverlay } from "../components/common/ScanlineOverlay";
import { GlowCard } from "../components/common/GlowCard";
import { CommandChip } from "../components/terminal/CommandChip";
import { LiftScorePanel } from "../components/terminal/LiftScorePanel";
import { fold } from "../utils/commandParser";
import { getSuggestion } from "../utils/suggestion";
import { UI_SPACING } from "../constants/theme";

const SUGGESTED_COMMANDS = [
  "optimize workspace",
  "enable kanban view",
  "disable kanban view",
  "switch to neon purple theme",
  "switch to neon green theme",
  "make dashboard compact",
  "add task ...",
  "add critical bug ...",
  "import issues ...",
  "highlight critical bugs",
  "move bugs to top",
  "enable analytics",
  "show system state",
  "undo last change",
  "reset config",
];

export const TerminalScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { logs, tasks, bugs } = useAppStore();
  const { uiConfig, commandHistory, executeCommand } = useConfigStore();
  const suggestion = getSuggestion(uiConfig, tasks, bugs);

  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);

  const handleExecute = useCallback((cmd: string) => {
    if (!cmd.trim()) return;
    executeCommand(cmd.trim());
    setInputValue("");
  }, [executeCommand]);

  // While typing, the chips narrow down to matching commands.
  const typed = fold(inputValue);
  const chips = SUGGESTED_COMMANDS.filter((cmd) => cmd.includes(typed));

  const handleChip = (cmd: string) => {
    if (!cmd.endsWith("...")) return handleExecute(cmd);
    setInputValue(cmd.slice(0, -3)); // Needs a title or a repository: let the user finish it.
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.root, { backgroundColor: colors.terminalBg }]}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      <ScanlineOverlay />
      
      <View style={[styles.header, { paddingTop: insets.top + UI_SPACING.md }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.primary }]}>DEVFORGE</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>// SHADOW MODE</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statusDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.statusText, { color: colors.primary }]}>OPERATOR ONLINE</Text>
        </View>
      </View>

      <View style={styles.content}>
        <LiftScorePanel />

        <View style={[styles.logsPanel, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SYSTEM LOGS</Text>
          <ScrollView
            ref={scrollRef}
            style={styles.logsScroll}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {logs.slice(-20).map((log) => (
              <Text key={log.id} style={[styles.logLine, { color: log.level === "ERR" ? colors.destructive : colors.primary }]}>
                [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}] [{log.level}] {log.message}
              </Text>
            ))}
          </ScrollView>
        </View>

        <View style={styles.historyContainer}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>COMMAND OUTPUT</Text>
          <FlatList
            data={commandHistory}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[styles.cmdOp, { color: colors.mutedForeground }]}>
                Tap a command below or type &apos;help&apos;.
              </Text>
            }
            renderItem={({ item }) => (
              <Animated.View entering={FadeInDown} style={styles.cmdBlock}>
                <Text style={[styles.cmdInput, { color: colors.mutedForeground }]}>
                  <Text style={{ color: colors.primary }}>{">"} </Text>{item.input}
                </Text>
                {item.operations.map((op, i) => (
                  <Text key={i} style={[styles.cmdOp, { color: colors.accent }]}>
                    ∙ {op.description}
                  </Text>
                ))}
                <Text style={[styles.cmdResponse, { color: item.success ? colors.terminalText : colors.destructive }]}>
                  {item.response}
                </Text>
              </Animated.View>
            )}
            contentContainerStyle={{ paddingBottom: UI_SPACING.md }}
          />
        </View>

        {suggestion && (
          <Pressable
            onPress={() => handleExecute(suggestion.command)}
            accessibilityRole="button"
            style={[styles.suggestion, { borderColor: colors.accent }]}
          >
            <Text style={[styles.suggestionText, { color: colors.mutedForeground }]}>
              {suggestion.message}{" "}
              <Text style={{ color: colors.accent }}>Run: {suggestion.command}</Text>
            </Text>
          </Pressable>
        )}

        <View style={styles.chipsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {chips.map((cmd) => (
              <CommandChip key={cmd} label={cmd} onPress={handleChip} />
            ))}
          </ScrollView>
        </View>

        <GlowCard style={[styles.inputRow, { marginBottom: UI_SPACING.md }]}>
          <Text style={[styles.prompt, { color: colors.primary }]}>{">"}</Text>
          <TextInput
            ref={inputRef}
            style={[styles.input, { color: colors.terminalText }]}
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={() => handleExecute(inputValue)}
            placeholder="enter command..."
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable onPress={() => handleExecute(inputValue)} style={styles.sendBtn} accessibilityLabel="Run command" accessibilityRole="button">
            <Feather name="send" size={16} color={colors.primary} />
          </Pressable>
        </GlowCard>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: UI_SPACING.lg,
    paddingBottom: UI_SPACING.md,
  },
  headerTitle: {
    fontFamily: "SpaceMonoBold",
    fontSize: 18,
    letterSpacing: 2,
  },
  headerSub: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: UI_SPACING.sm,
  },
  statusText: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: UI_SPACING.md,
  },
  logsPanel: {
    height: 120,
    borderRadius: UI_SPACING.sm,
    borderWidth: 1,
    padding: UI_SPACING.sm,
    marginBottom: UI_SPACING.md,
  },
  sectionLabel: {
    fontFamily: "SpaceMono",
    fontSize: 8,
    letterSpacing: 1.5,
    marginBottom: UI_SPACING.xs,
  },
  logsScroll: {
    flex: 1,
  },
  logLine: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    lineHeight: 14,
  },
  historyContainer: {
    flex: 1,
  },
  cmdBlock: {
    marginBottom: UI_SPACING.md,
  },
  cmdInput: {
    fontFamily: "SpaceMono",
    fontSize: 14,
  },
  cmdOp: {
    fontFamily: "SpaceMono",
    fontSize: 11,
    marginLeft: UI_SPACING.md,
    marginTop: 2,
  },
  cmdResponse: {
    fontFamily: "SpaceMono",
    fontSize: 13,
    marginLeft: UI_SPACING.md,
    marginTop: 4,
  },
  suggestion: {
    borderLeftWidth: 2,
    paddingVertical: UI_SPACING.sm,
    paddingHorizontal: UI_SPACING.md,
    marginBottom: UI_SPACING.sm,
  },
  suggestionText: {
    fontFamily: "SpaceMono",
    fontSize: 11,
  },
  chipsContainer: {
    height: 44,
    marginBottom: UI_SPACING.sm,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: UI_SPACING.sm,
  },
  prompt: {
    fontFamily: "SpaceMono",
    fontSize: 18,
    marginRight: UI_SPACING.sm,
  },
  input: {
    flex: 1,
    fontFamily: "SpaceMono",
    fontSize: 14,
    padding: 0,
  },
  sendBtn: {
    padding: UI_SPACING.sm,
  },
});
