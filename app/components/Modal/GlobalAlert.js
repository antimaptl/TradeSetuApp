import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { hideAlert } from '../../store/slices/alert/alertSlice';
import CustomAlert from './CustomAlert';

const GlobalAlert = () => {
  const dispatch = useDispatch();
  const alertState = useSelector((state) => state.alert || { visible: false });

  if (!alertState.visible) return null;

  const handleConfirm = () => {
    if (alertState.onConfirm && typeof alertState.onConfirm === 'function') {
      alertState.onConfirm();
    }
    dispatch(hideAlert());
  };

  const handleCancel = () => {
    if (alertState.onCancel && typeof alertState.onCancel === 'function') {
      alertState.onCancel();
    }
    dispatch(hideAlert());
  };

  return (
    <CustomAlert
      visible={alertState.visible}
      title={alertState.title}
      message={alertState.message}
      type={alertState.type}
      confirmText={alertState.confirmText}
      cancelText={alertState.cancelText}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );
};

export default GlobalAlert;
