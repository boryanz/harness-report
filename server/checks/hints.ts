export type ErrorCause = 'environment' | 'agent' | 'unknown'

// [pattern, plain explanation, who is to blame]
const ERROR_HINTS: [RegExp, string, ErrorCause][] = [
    [/jemalloc>: Unsupported system page size/, "ripgrep binary crashes in the sandbox (memory page size), so use grep", 'environment'],
    [/Tool '[\w-]+' does not exist/, "the tool isn't available to this agent: MCP server not connected, or missing from `tools:`", 'environment'],
    [/Parent directory does not exist/, "create can't make folders, so it needs a mkdir first", 'agent'],
    [/Path does not exist/, 'guessing file paths instead of searching for them', 'agent'],
    [/timed out|-32001/, "the MCP server didn't answer in time", 'environment'],
    [/HTTP 5\d\d/, 'the server behind the MCP returned an error (5xx)', 'environment'],
    [/HTTP 4\d\d/, 'the MCP call was rejected (4xx): wrong arguments or no permission', 'agent'],
    [/Required|Invalid input|Expected \w+, received/, "the agent sent arguments that don't match the tool's schema", 'agent'],
    [/No match found|Multiple matches found/, "edit's old text didn't match the file", 'agent'],
]

function findHint(messages: string[]) {
    return ERROR_HINTS.find(([pattern]) => messages.some((message) => pattern.test(message)))
}

// A plain explanation of a known error, or an empty string
export function errorHint(messages: string[]): string {
    return findHint(messages)?.[1] ?? ''
}

// Whether a known error comes from the environment (sandbox, MCP server) or from the agent's own mistake
export function errorCause(messages: string[]): ErrorCause {
    return findHint(messages)?.[2] ?? 'unknown'
}
