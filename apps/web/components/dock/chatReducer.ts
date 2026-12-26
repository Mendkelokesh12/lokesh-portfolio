export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

export interface ChatState {
  draft: string
  messages: ChatMessage[]
  isThinking: boolean
}

export type ChatAction =
  | { type: 'SET_DRAFT'; value: string }
  | { type: 'SUBMIT_START'; text: string }
  | { type: 'SUBMIT_SUCCESS'; reply: string }
  | { type: 'SUBMIT_ERROR'; message: string }

export const INITIAL_CHAT_STATE: ChatState = {
  draft: '',
  messages: [],
  isThinking: false,
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_DRAFT':
      return { ...state, draft: action.value }
    case 'SUBMIT_START':
      return {
        draft: '',
        messages: [...state.messages, { role: 'user', text: action.text }],
        isThinking: true,
      }
    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        messages: [...state.messages, { role: 'assistant', text: action.reply }],
        isThinking: false,
      }
    case 'SUBMIT_ERROR':
      return {
        ...state,
        messages: [...state.messages, { role: 'assistant', text: action.message }],
        isThinking: false,
      }
  }
}
