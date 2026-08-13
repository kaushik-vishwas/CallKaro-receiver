import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {ReceiverUser} from '@shared/types';
import {
  authenticationService,
  clearAuthToken,
} from '../services/authentication.service';

type AuthState = {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  token: string | null;
  user: ReceiverUser | null;
  error: string | null;
  mustChangePassword: boolean;
  /** False until account transition finishes (keeps user on AuthStack). */
  entryReady: boolean;
};

const initialState: AuthState = {
  status: 'idle',
  token: null,
  user: null,
  error: null,
  mustChangePassword: false,
  entryReady: false,
};

export const loginReceiver = createAsyncThunk(
  'authentication/login',
  async (payload: {email: string; password: string}) => {
    const session = await authenticationService.login(
      payload.email,
      payload.password,
    );
    return {
      token: session.accessToken,
      user: session.user,
      mustChangePassword: Boolean(session.user?.mustChangePassword),
    };
  },
);

export const updateReceiverPassword = createAsyncThunk(
  'authentication/updatePassword',
  async (payload: {newPassword: string; confirmNewPassword: string}) => {
    const user = await authenticationService.updatePassword(
      payload.newPassword,
      payload.confirmNewPassword,
    );
    return user;
  },
);

export const loadStoredSession = createAsyncThunk(
  'authentication/loadStoredSession',
  async () => {
    const token = await authenticationService.getStoredToken();
    if (!token) {
      return {
        token: null,
        user: null,
        mustChangePassword: false,
        entryReady: false,
      };
    }
    try {
      const user = await authenticationService.getUser();
      const mustChangePassword = Boolean(user.mustChangePassword);
      return {
        token,
        user,
        mustChangePassword,
        // Returning users skip the post-login animation.
        entryReady: !mustChangePassword,
      };
    } catch {
      // Keep token if /me fails (slow network). Clearing it caused
      // "login then blank / back to empty login form".
      return {
        token,
        user: null,
        mustChangePassword: false,
        entryReady: true,
      };
    }
  },
);

export const logoutReceiver = createAsyncThunk(
  'authentication/logout',
  async () => {
    try {
      const {apiClient} = await import('@services/api/client');
      await apiClient.post('/receiver/logout');
    } catch {
      // Still clear local session even if offline API fails.
    }
    try {
      const {disconnectChatSocket} = await import(
        '@services/realtime/chatSocket'
      );
      disconnectChatSocket();
    } catch {
      // Socket may not be connected
    }
    await clearAuthToken();
  },
);

export const authenticationSlice = createSlice({
  name: 'authentication',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    completeEntry(state) {
      state.entryReady = true;
      state.mustChangePassword = false;
      if (state.user) {
        state.user.mustChangePassword = false;
      }
    },
    setUser(state, action: PayloadAction<ReceiverUser | null>) {
      state.user = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginReceiver.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginReceiver.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.mustChangePassword = action.payload.mustChangePassword;
        state.entryReady = false;
      })
      .addCase(loginReceiver.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Login failed';
      })
      .addCase(updateReceiverPassword.fulfilled, (state, action) => {
        state.user = action.payload;
        state.mustChangePassword = false;
      })
      .addCase(loadStoredSession.fulfilled, (state, action) => {
        // Don't wipe a login that finished while bootstrap was still in flight.
        if (!action.payload.token && state.token) {
          return;
        }
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.mustChangePassword = action.payload.mustChangePassword;
        state.entryReady = action.payload.entryReady;
        state.status = action.payload.token ? 'succeeded' : 'idle';
      })
      .addCase(logoutReceiver.fulfilled, state => {
        state.status = 'idle';
        state.token = null;
        state.user = null;
        state.error = null;
        state.mustChangePassword = false;
        state.entryReady = false;
      });
  },
});

export const {clearAuthError, completeEntry, setUser} =
  authenticationSlice.actions;
export const authenticationReducer = authenticationSlice.reducer;
