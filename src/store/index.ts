import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "@/services/api-service/authApi";
import { rolesApiSlice } from "@/services/api-service/rolesApi";
import { permissionsApiSlice } from "@/services/api-service/permissionsApi";
import authReducer from "./slices/authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [rolesApiSlice.reducerPath]: rolesApiSlice.reducer,
    [permissionsApiSlice.reducerPath]: permissionsApiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware, rolesApiSlice.middleware, permissionsApiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
