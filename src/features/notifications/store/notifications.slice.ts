import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {AppNotification, NotificationsState} from '../types';
import {notificationsService} from '../services/notifications.service';

const initialState: NotificationsState = {
  status: 'idle',
  items: [],
  unreadCount: 0,
  error: null,
};

export const loadNotifications = createAsyncThunk(
  'notifications/load',
  async () => notificationsService.list(),
);

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (id: string) => notificationsService.markRead(id),
);

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAllRead',
  async () => notificationsService.markAllRead(),
);

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    prependNotification(state, action: PayloadAction<AppNotification>) {
      if (state.items.some(item => item.id === action.payload.id)) {
        return;
      }
      state.items = [action.payload, ...state.items];
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
    },
    clearNotificationsError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadNotifications.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(loadNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to load notifications';
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const next = action.payload;
        const prev = state.items.find(item => item.id === next.id);
        state.items = state.items.map(item =>
          item.id === next.id ? next : item,
        );
        if (prev && !prev.read && next.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.unreadCount = action.payload.unreadCount;
      });
  },
});

export const {prependNotification, clearNotificationsError} =
  notificationsSlice.actions;
export const notificationsReducer = notificationsSlice.reducer;
