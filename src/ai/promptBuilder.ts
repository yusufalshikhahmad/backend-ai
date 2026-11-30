import type { AssistantMode, AssistantPageContext } from './providers/types';
import { composeGroundedPrompt } from './promptComposer';

export { composeGroundedPrompt, type GroundedPromptResult, type GroundingStatus } from './promptComposer';

/**
 * Backwards-compatible wrapper that builds a grounded system instruction for 404 Found AI.
 */
export function buildAssistantSystemPrompt(
  mode: AssistantMode,
  context: AssistantPageContext,
  userMessage = ''
): string {
  return composeGroundedPrompt({ userMessage, mode, context }).systemPrompt;
}
