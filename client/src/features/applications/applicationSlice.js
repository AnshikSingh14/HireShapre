import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchMyApplications = createAsyncThunk(
  "applications/fetchMy",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/applications/my");
      return data.applications;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load applications");
    }
  }
);

export const fetchJobApplications = createAsyncThunk(
  "applications/fetchByJob",
  async ({ jobId, params = {} }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/applications/job/${jobId}`, { params });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load applicants");
    }
  }
);

const applicationSlice = createSlice({
  name: "applications",
  initialState: {
    myApplications: [],
    jobApplicants: [],
    currentJob: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyApplications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.myApplications = action.payload;
      })
      .addCase(fetchMyApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchJobApplications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchJobApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.jobApplicants = action.payload.applications;
        state.currentJob = action.payload.job;
      })
      .addCase(fetchJobApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default applicationSlice.reducer;
