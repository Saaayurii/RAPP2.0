'use client';

import dynamic from 'next/dynamic';
import { LoadingSpinner } from './ui/LoadingSpinner';

export var DynamicLoginForm = dynamic(
  () => import('./auth/LoginForm').then(mod => ({ default: mod.LoginForm })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export var DynamicRegisterForm = dynamic(
  () => import('./auth/RegisterForm').then(mod => ({ default: mod.RegisterForm })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export var DynamicChatList = dynamic(
  () => import('./chat/ChatList').then(mod => ({ default: mod.ChatList })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export var DynamicMessageList = dynamic(
  () => import('./chat/MessageList').then(mod => ({ default: mod.MessageList })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export var DynamicMessageInput = dynamic(
  () => import('./chat/MessageInput').then(mod => ({ default: mod.MessageInput })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

// Remove problematic dynamic imports for now - use direct imports instead
// These can be enabled later when proper React components are created