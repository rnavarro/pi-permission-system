import type { SkillPromptEntry } from "./skill-prompt-sanitizer";
import { formatToolInputForPrompt } from "./tool-input-preview";
import type { PermissionCheckResult } from "./types";

const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";

function truncateBashCommand(command: string, maxLen = 200): string {
  const oneLine = command.replace(/\n/g, " ").replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLen) return oneLine;
  return `${oneLine.slice(0, maxLen)}...`;
}

export function formatMissingToolNameReason(): string {
  return "Tool call was blocked because no tool name was provided. Use a registered tool name from pi.getAllTools().";
}

export function formatUnknownToolReason(
  toolName: string,
  availableToolNames: readonly string[],
): string {
  const preview = availableToolNames.slice(0, 10);
  const suffix = availableToolNames.length > preview.length ? ", ..." : "";
  const availableList =
    preview.length > 0 ? `${preview.join(", ")}${suffix}` : "none";

  const mcpHint =
    toolName === "mcp"
      ? ""
      : ' If this was intended as an MCP server tool, call the registered \'mcp\' tool when available (for example: {"tool":"server:tool"}).';

  return `Tool '${toolName}' is not registered in this runtime and was blocked before permission checks.${mcpHint} Registered tools: ${availableList}.`;
}

export function formatPermissionHardStopHint(
  result: PermissionCheckResult,
): string {
  if ((result.source === "mcp" || result.toolName === "mcp") && result.target) {
    return "Hard stop: this MCP permission denial is policy-enforced. Do not retry this target, do not run discovery/investigation to bypass it, and report the block to the user.";
  }

  return "Hard stop: this permission denial is policy-enforced. Do not retry or investigate bypasses; report the block to the user.";
}

export function formatDenyReason(
  result: PermissionCheckResult,
  agentName?: string,
): string {
  const parts: string[] = [];

  if (agentName) {
    parts.push(`Agent '${agentName}'`);
  }

  if ((result.source === "mcp" || result.toolName === "mcp") && result.target) {
    parts.push(`is not permitted to run MCP target '${result.target}'`);
  } else {
    parts.push(`is not permitted to run '${result.toolName}'`);
  }

  if (result.command) {
    parts.push(`command '${result.command}'`);
  }

  if (result.matchedPattern) {
    parts.push(`(matched '${result.matchedPattern}')`);
  }

  return `${parts.join(" ")}. ${formatPermissionHardStopHint(result)}`;
}

export function formatUserDeniedReason(
  result: PermissionCheckResult,
  denialReason?: string,
): string {
  const base =
    (result.source === "mcp" || result.toolName === "mcp") && result.target
      ? `User denied MCP target '${result.target}'.`
      : result.toolName === "bash" && result.command
        ? `User denied bash command '${result.command}'.`
        : `User denied tool '${result.toolName}'.`;
  const reasonSuffix = denialReason ? ` Reason: ${denialReason}.` : "";

  return `${base}${reasonSuffix} ${formatPermissionHardStopHint(result)}`;
}

export function formatAskPrompt(
  result: PermissionCheckResult,
  agentName?: string,
  input?: unknown,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";

  if (result.toolName === "bash") {
    const pattern = result.matchedPattern
      ? `${DIM}(matched '${result.matchedPattern}')${RESET}`
      : "";
    return [
      `${BOLD}Bash command${RESET} ${pattern}`,
      "",
      `  ${CYAN}${truncateBashCommand(result.command || "")}${RESET}`,
      "",
      `${subject} wants to run this command. Allow?`,
    ].join("\n");
  }

  if ((result.source === "mcp" || result.toolName === "mcp") && result.target) {
    const pattern = result.matchedPattern
      ? `${DIM}(matched '${result.matchedPattern}')${RESET}`
      : "";
    return [
      `${BOLD}MCP tool call${RESET} ${pattern}`,
      "",
      `  ${CYAN}${result.target}${RESET}`,
      "",
      `${subject} wants to call this MCP target. Allow?`,
    ].join("\n");
  }

  const pattern = result.matchedPattern
    ? `${DIM}(matched '${result.matchedPattern}')${RESET}`
    : "";
  const inputPreview = formatToolInputForPrompt(result.toolName, input);
  const inputSuffix = inputPreview ? `\n  ${DIM}${inputPreview}${RESET}` : "";
  return [
    `${BOLD}Tool: ${result.toolName}${RESET} ${pattern}`,
    inputSuffix,
    "",
    `${subject} wants to use this tool. Allow?`,
  ].join("\n");
}

export function formatSkillAskPrompt(
  skillName: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  return `${subject} requested skill '${skillName}'. Allow loading this skill?`;
}

export function formatSkillPathAskPrompt(
  skill: SkillPromptEntry,
  readPath: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  return `${subject} requested access to skill '${skill.name}' via '${readPath}'. Allow this read?`;
}

export function formatSkillPathDenyReason(
  skill: SkillPromptEntry,
  readPath: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  return `${subject} is not permitted to access skill '${skill.name}' via '${readPath}'.`;
}
