import { useCallback, useEffect, useState } from 'react';

import { container } from '@/di/container';
import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { RealtimeStatus } from '@/domain/repositories/common';
import type { User } from '@/domain/entities/User';
import { errorMessage } from '../utils/errors';

interface ConversationsState {
  key: string;
  conversations: ChatConversation[];
  loading: boolean;
  error: string | null;
  status: RealtimeStatus;
}

function sortConversations(items: ChatConversation[]): ChatConversation[] {
  return [...items].sort((a, b) =>
    String(b.lastMessageAt ?? b.createdAt ?? '').localeCompare(
      String(a.lastMessageAt ?? a.createdAt ?? ''),
    ),
  );
}

export function useConversations(user: User | null) {
  const key = user ? `${user.id}:${user.role}` : '';
  const [state, setState] = useState<ConversationsState>({
    key,
    conversations: [],
    loading: !!user,
    error: null,
    status: 'connecting',
  });

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const result = await container.useCases.listConversations.execute(user.id, user.role);
      setState((current) =>
        current.key === key
          ? { ...current, conversations: sortConversations(result), loading: false, error: null }
          : current,
      );
    } catch (caught) {
      setState((current) =>
        current.key === key
          ? { ...current, error: errorMessage(caught), loading: false }
          : current,
      );
    }
  }, [key, user]);

  const refresh = useCallback(async () => {
    setState((current) => (current.key === key ? { ...current, loading: true } : current));
    await load();
  }, [key, load]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void load();

    const unsubscribe = container.useCases.observeConversations.execute(
      user.id,
      user.role,
      (incoming) => {
        if (!active) return;
        setState((current) =>
          current.key === key
            ? {
                ...current,
                conversations: sortConversations([
                  incoming,
                  ...current.conversations.filter((item) => item.id !== incoming.id),
                ]),
              }
            : current,
        );
      },
      (status) => {
        if (!active) return;
        setState((current) => (current.key === key ? { ...current, status } : current));
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [key, load, user]);

  const current: ConversationsState =
    state.key === key
      ? state
      : { key, conversations: [], loading: !!user, error: null, status: 'connecting' };

  return {
    conversations: current.conversations,
    loading: current.loading,
    error: current.error,
    status: current.status,
    refresh,
  };
}
