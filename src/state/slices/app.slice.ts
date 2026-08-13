import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {LanguageId} from '@shared/constants';

type AppState = {
  language: LanguageId;
  languageSelected: boolean;
};

const initialState: AppState = {
  language: 'en',
  languageSelected: false,
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<LanguageId>) {
      state.language = action.payload;
      state.languageSelected = true;
    },
    setLanguageSelected(state, action: PayloadAction<boolean>) {
      state.languageSelected = action.payload;
    },
  },
});

export const {setLanguage, setLanguageSelected} = appSlice.actions;
