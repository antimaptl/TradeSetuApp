import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  visible: false,
  title: '',
  message: '',
  type: 'info', // 'success', 'error', 'warning', 'confirm'
  confirmText: 'OK',
  cancelText: 'Cancel',
  onConfirm: null,
  onCancel: null,
};

const alertSlice = createSlice({
  name: 'alert',
  initialState,
  reducers: {
    showAlert: (state, action) => {
      const { title, message, type, confirmText, cancelText, onConfirm, onCancel } = action.payload;
      state.visible = true;
      state.title = title || '';
      state.message = message || '';
      state.type = type || 'info';
      state.confirmText = confirmText || 'OK';
      state.cancelText = cancelText || 'Cancel';
      state.onConfirm = onConfirm || null;
      state.onCancel = onCancel || null;
    },
    hideAlert: (state) => {
      state.visible = false;
      state.title = '';
      state.message = '';
      state.type = 'info';
      state.confirmText = 'OK';
      state.cancelText = 'Cancel';
      state.onConfirm = null;
      state.onCancel = null;
    },
  },
});

export const { showAlert, hideAlert } = alertSlice.actions;
export default alertSlice.reducer;
