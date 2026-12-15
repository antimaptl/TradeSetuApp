import {
  VEHICLE_CHANGE,
  VEHICLE_CHANGE_SUCCESSFUL,
  VEHICLE_CHANGE_FAILED,
  CLEAR_VEHICLE_CHANGE_STATE,
} from "./actionTypes"

// Vehicle change
export const vehicleChange = (loadingId, vehicleChangeData) => ({
  type: VEHICLE_CHANGE,
  payload: { loadingId, vehicleChangeData },
})

export const vehicleChangeSuccessful = (loading) => ({
  type: VEHICLE_CHANGE_SUCCESSFUL,
  payload: loading,
})

export const vehicleChangeFailed = (error) => ({
  type: VEHICLE_CHANGE_FAILED,
  payload: error,
})

export const clearVehicleChangeState = () => ({
  type: CLEAR_VEHICLE_CHANGE_STATE,
})
