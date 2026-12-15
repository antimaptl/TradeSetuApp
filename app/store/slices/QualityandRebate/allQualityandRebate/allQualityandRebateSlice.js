import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  schedules: [],
  isLoading: false,
  error: null,
  
  // Update state
  isUpdating: false,
  updateError: null,
  updateSuccess: false,
  
  // Delete state
  isDeleting: false,
  deleteError: null,
  deleteSuccess: false,
};

const allQualityandRebateSlice = createSlice({
  name: 'allQualityandRebate',
  initialState,
  reducers: {
    // Get all schedules
    getAllSchedulesRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    getAllSchedulesSuccess: (state, action) => {
      state.isLoading = false;
      state.schedules = action.payload;
      state.error = null;
    },
    getAllSchedulesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Update schedule
    updateScheduleRequest: (state) => {
      state.isUpdating = true;
      state.updateError = null;
      state.updateSuccess = false;
    },
    updateScheduleSuccess: (state, action) => {
      state.isUpdating = false;
      state.updateSuccess = true;
      state.updateError = null;
      // Update the schedule in the list
      const index = state.schedules.findIndex(s => s.id === action.payload.id);
      if (index !== -1) {
        state.schedules[index] = action.payload;
      }
    },
    updateScheduleFailure: (state, action) => {
      state.isUpdating = false;
      state.updateError = action.payload;
      state.updateSuccess = false;
    },

    // Delete schedule
    deleteScheduleRequest: (state) => {
      state.isDeleting = true;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
    deleteScheduleSuccess: (state, action) => {
      state.isDeleting = false;
      state.deleteSuccess = true;
      state.deleteError = null;
      // Remove the schedule from the list
      state.schedules = state.schedules.filter(s => s.id !== action.payload);
    },
    deleteScheduleFailure: (state, action) => {
      state.isDeleting = false;
      state.deleteError = action.payload;
      state.deleteSuccess = false;
    },

    // Reset states
    resetUpdateSchedule: (state) => {
      state.isUpdating = false;
      state.updateError = null;
      state.updateSuccess = false;
    },
    resetDeleteSchedule: (state) => {
      state.isDeleting = false;
      state.deleteError = null;
      state.deleteSuccess = false;
    },
  },
});

export const {
  getAllSchedulesRequest,
  getAllSchedulesSuccess,
  getAllSchedulesFailure,
  updateScheduleRequest,
  updateScheduleSuccess,
  updateScheduleFailure,
  deleteScheduleRequest,
  deleteScheduleSuccess,
  deleteScheduleFailure,
  resetUpdateSchedule,
  resetDeleteSchedule,
} = allQualityandRebateSlice.actions;

export default allQualityandRebateSlice.reducer;
