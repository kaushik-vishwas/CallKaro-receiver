export type ChatPreview = {
  id: string;
  name: string;
  avatarUrl: string;
  preview: string;
  time: string;
  unread: number;
  online: boolean;
};

export const CHAT_LIST: ChatPreview[] = [
  {
    id: '1',
    name: 'Yash',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    preview: 'How are you ?',
    time: '05:23 PM',
    unread: 1,
    online: true,
  },
  {
    id: '2',
    name: 'Raj',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    preview: 'How are you ?',
    time: '05:23 PM',
    unread: 1,
    online: true,
  },
  {
    id: '3',
    name: 'Joseph',
    avatarUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
    preview: 'How are you ?',
    time: '05:23 PM',
    unread: 1,
    online: true,
  },
  {
    id: '4',
    name: 'Tanuj',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
    preview: 'How are you ?',
    time: '05:23 PM',
    unread: 1,
    online: true,
  },
  {
    id: '5',
    name: 'Uttam',
    avatarUrl:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
    preview: 'How are you ?',
    time: '05:23 PM',
    unread: 1,
    online: true,
  },
];
