import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';
import interviewSlice from './slices/interviewSlice';
import candidateSlice from './slices/candidateSlice';

const persistConfig = {
  key: 'ai-interview-assistant',
  storage,
  whitelist: ['interview', 'candidate'], // Only persist these reducers
};

const rootReducer = combineReducers({
  interview: interviewSlice,
  candidate: candidateSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;