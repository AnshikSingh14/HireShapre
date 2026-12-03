import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchMyInterviews = createAsyncThunk(
  "interviews/fetchMy",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/interviews/my");
      return data.interviews;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load interviews");
    }
  }
);

const interviewSlice = createSlice({
  name: "interviews",
  initialState: {
    interviews: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyInterviews.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyInterviews.fulfilled, (state, action) => {
        state.loading = false;
        state.interviews = action.payload;
      })
      .addCase(fetchMyInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default interviewSlice.reducer;
