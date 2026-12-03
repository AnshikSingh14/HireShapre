import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchCandidateProfile = createAsyncThunk(
  "candidate/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/candidate/profile");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load profile");
    }
  }
);

export const fetchCandidateDashboard = createAsyncThunk(
  "candidate/fetchDashboard",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/candidate/dashboard");
      return data.dashboard;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load dashboard");
    }
  }
);

export const fetchSavedJobs = createAsyncThunk(
  "candidate/fetchSavedJobs",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/candidate/saved-jobs");
      return data.savedJobs;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load saved jobs");
    }
  }
);

export const toggleSavedJob = createAsyncThunk(
  "candidate/toggleSavedJob",
  async (jobId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/candidate/saved-jobs/${jobId}`);
      return { jobId, saved: data.saved, message: data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update saved job");
    }
  }
);

const candidateSlice = createSlice({
  name: "candidate",
  initialState: {
    profile: null,
    completionPercentage: 0,
    dashboard: null,
    savedJobs: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCandidateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload.profile;
        state.completionPercentage = action.payload.completionPercentage;
      })
      .addCase(fetchCandidateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCandidateDashboard.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCandidateDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchCandidateDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSavedJobs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSavedJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.savedJobs = action.payload;
      })
      .addCase(fetchSavedJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleSavedJob.fulfilled, (state, action) => {
        if (!action.payload.saved) {
          state.savedJobs = state.savedJobs.filter(
            (item) => item.jobId?._id !== action.payload.jobId
          );
        }
      });
  },
});

export default candidateSlice.reducer;
