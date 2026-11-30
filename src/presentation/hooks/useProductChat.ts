import { useCallback, useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { ChatMessage } from '@/domain/entities/ChatMessage';
import type { RealtimeStatus } from '@/domain/repositories/common';
import type { User } from '@/domain/entities/User';
import { errorMessage } from '../utils/errors';

interface ChatState {
  id: string;
  conversation: ChatConversation | null;
  messages: ChatMessage[];
  loading: boolean;
  sending: boolean;
  error: string | null;
  status: RealtimeStatus;
}

function initialState(id: string): ChatState {
  return {
    id,
    conversation: null,
    messages: [],
    loading: true,
    sending: false,
    error: null,
    status: 'connecting',
  };
}

function upsertMessage(messages: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  const withoutDuplicate = messages.filter(
    (message) => message.id !== incoming.id && !(incoming.pending && message.id === incoming.id),
  );
  return [...withoutDuplicate, incoming].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Orquesta carga inicial, suscripción en tiempo real y envío para una conversación. */
export function useProductChat(conversationId: string, user: User | null) {
  const [state, setState] = useState<ChatState>(() => initialState(conversationId));

  useEffect(() => {
    if (!conversationId) return;
    let active = true;

    void Promise.all([
      container.useCases.getConversationById.execute(conversationId),
      container.useCases.listMessages.execute(conversationId),
    ]).then(
      ([foundConversation, foundMessages]) => {
        if (!active) return;
        setState((current) =>
          current.id === conversationId
            ? { ...current, conversation: foundConversation, messages: foundMessages, loading: false }
            : current,
        );
      },
      (caught) => {
        if (!active) return;
        setState((current) =>
          current.id === conversationId
            ? { ...current, error: errorMessage(caught), loading: false }
            : current,
        );
      },
    );

    const unsubscribe = container.useCases.observeMessages.execute(
      conversationId,
      (message) => {
        if (!active) return;
        setState((current) =>
          current.id === conversationId
            ? { ...current, messages: upsertMessage(current.messages, message) }
            : current,
        );
      },
      (status) => {
        if (!active) return;
        setState((current) => (current.id === conversationId ? { ...current, status } : current));
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [conversationId]);

  const send = useCallback(
    async (content: string) => {
      if (!user || !content.trim()) return;
      setState((current) =>
        current.id === conversationId ? { ...current, sending: true } : current,
      );
      try {
        const sent = await container.useCases.sendMessage.execute({
          conversationId,
          senderId: user.id,
          senderRole: user.role,
          content,
        });
        setState((current) =>
          current.id === conversationId
            ? {
                ...current,
                messages: upsertMessage(current.messages, sent),
                conversation: current.conversation
                  ? {
                      ...current.conversation,
                      lastMessage: sent.content,
                      lastMessageAt: sent.createdAt,
                    }
                  : current.conversation,
                error: null,
              }
            : current,
        );
      } catch (caught) {
        setState((current) =>
          current.id === conversationId ? { ...current, error: errorMessage(caught) } : current,
        );
      } finally {
        setState((current) =>
          current.id === conversationId ? { ...current, sending: false } : current,
        );
      }
    },
    [conversationId, user],
  );

  const current = state.id === conversationId ? state : initialState(conversationId);

  return {
    conversation: current.conversation,
    messages: current.messages,
    loading: current.loading,
    sending: current.sending,
    error: current.error,
    status: current.status,
    send,
  };
}
