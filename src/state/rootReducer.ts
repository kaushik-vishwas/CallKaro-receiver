import {combineReducers} from '@reduxjs/toolkit';
import {appSlice} from './slices/app.slice';
import {authenticationReducer} from '@features/authentication/store/authentication.slice';
import {notificationsReducer} from '@features/notifications';

export const rootReducer = combineReducers({
  app: appSlice.reducer,
  authentication: authenticationReducer,
  notifications: notificationsReducer,
});
