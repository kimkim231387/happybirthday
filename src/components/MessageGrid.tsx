'use client';

import { useState } from 'react';
import type { Message } from '@/types';
import MessageCard from './MessageCard';

interface Props {
  messages: Message[];
}

export default function MessageGrid({ messages: initialMessages }: Props) {
  const [messages, setMessages] = useState(initialMessages);

  const handleUpdate = (updated: Message) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === updated.id ? updated : m))
    );
  };

  if (messages.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-6xl mb-4">💌</p>
        <p className="text-gray-500 text-lg">아직 메시지가 없어요.</p>
        <p className="text-gray-400 mt-1">첫 번째 메시지를 남겨보세요!</p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
      {messages.map((message) => (
        <MessageCard key={message.id} message={message} onUpdate={handleUpdate} />
      ))}
    </div>
  );
}
