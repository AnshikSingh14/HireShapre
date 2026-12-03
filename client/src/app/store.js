import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import jobReducer from "../features/jobs/jobSlice";
import candidateReducer from "../features/candidate/candidateSlice";
import applicationReducer from "../features/applications/applicationSlice";
import interviewReducer from "../features/interviews/interviewSlice";
import notificationReducer from "../features/notifications/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer,
    candidate: candidateReducer,
    applications: applicationReducer,
    interviews: interviewReducer,
    notifications: notificationReducer,
  },
});
