import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Message } from '../types';

const Messaging: React.FC<{ user: any }> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    let subscription: ReturnType<typeof supabase.channel> | null = null;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('to_user', user.id);
      if (!error) setMessages(data || []);
      // handle error if needed
    };

    if (user?.id) {
      fetchMessages();

      // Subscribe to new messages for this user
      subscription = supabase
        .channel('messages-insert')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `to_user=eq.${user.id}`,
          },
          (payload) => {
            setMessages((prev) => [...prev, payload.new as Message]);
          }
        )
        .subscribe();
    }

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [user?.id]);

  return (
    <div>
      <h2 className="text-lg font-medium">Messages</h2>
      <div className="mt-4 space-y-4">
        {messages.length === 0 ? (
          <p className="text-gray-500">No messages found.</p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className="p-4 border border-gray-200 rounded-md shadow-sm"
            >
              <p className="text-sm text-gray-700">
                <strong>From:</strong> {message.senderId}
              </p>
              <p className="mt-1 text-gray-900">{message.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Messaging;