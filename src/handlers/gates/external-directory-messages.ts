const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";

function truncateCommand(command: string, maxLen = 120): string {
  const oneLine = command.replace(/\n/g, " ").replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLen) return oneLine;
  return `${oneLine.slice(0, maxLen)}...`;
}

export function formatExternalDirectoryHardStopHint(): string {
  return "Hard stop: this external directory permission denial is policy-enforced. Do not retry this path, do not attempt a filesystem bypass, and report the block to the user.";
}

export function formatExternalDirectoryAskPrompt(
  toolName: string,
  pathValue: string,
  cwd: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  return [
    `${BOLD}External path access${RESET}`,
    "",
    `  ${YELLOW}Path:${RESET}  ${pathValue}`,
    `  ${DIM}CWD:${RESET}   ${DIM}${cwd}${RESET}`,
    `  ${DIM}Tool:${RESET}  ${DIM}${toolName}${RESET}`,
    "",
    `${subject} wants to access a path outside the working directory.`,
    "Allow this external directory access?",
  ].join("\n");
}

export function formatExternalDirectoryDenyReason(
  toolName: string,
  pathValue: string,
  cwd: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  return `${subject} is not permitted to run tool '${toolName}' for path '${pathValue}' outside working directory '${cwd}'. ${formatExternalDirectoryHardStopHint()}`;
}

export function formatExternalDirectoryUserDeniedReason(
  toolName: string,
  pathValue: string,
  denialReason?: string,
): string {
  const reasonSuffix = denialReason ? ` Reason: ${denialReason}.` : "";
  return `User denied external directory access for tool '${toolName}' path '${pathValue}'.${reasonSuffix} ${formatExternalDirectoryHardStopHint()}`;
}

export function formatBashExternalDirectoryAskPrompt(
  command: string,
  externalPaths: string[],
  cwd: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  const pathLines = externalPaths.map((p) => `  ${YELLOW}${p}${RESET}`).join("\n");
  return [
    `${BOLD}External path access${RESET}`,
    "",
    pathLines,
    "",
    `  ${DIM}CWD:${RESET}  ${DIM}${cwd}${RESET}`,
    `  ${DIM}Cmd:${RESET}  ${DIM}${truncateCommand(command)}${RESET}`,
    "",
    `${subject} wants to run a bash command referencing path(s) outside`,
    "the working directory. Allow this external directory access?",
  ].join("\n");
}

export function formatBashExternalDirectoryDenyReason(
  command: string,
  externalPaths: string[],
  cwd: string,
  agentName?: string,
): string {
  const subject = agentName ? `Agent '${agentName}'` : "Current agent";
  const pathList = externalPaths.join(", ");
  return `${subject} is not permitted to run bash command '${truncateCommand(command)}' which references path(s) outside working directory '${cwd}': ${pathList}. ${formatExternalDirectoryHardStopHint()}`;
}
