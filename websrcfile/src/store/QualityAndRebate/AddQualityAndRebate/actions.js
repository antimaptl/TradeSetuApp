import {
  GET_CATEGORIES,
  GET_CATEGORIES_SUCCESSFUL,
  GET_CATEGORIES_FAILED,
  GET_SUBCATEGORIES,
  GET_SUBCATEGORIES_SUCCESSFUL,
  GET_SUBCATEGORIES_FAILED,
  GET_VARIETIES,
  GET_VARIETIES_SUCCESSFUL,
  GET_VARIETIES_FAILED,
  ADD_QUALITY_REBATE_SCHEDULE,
  ADD_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
  ADD_QUALITY_REBATE_SCHEDULE_FAILED,
  CLEAR_QUALITY_REBATE_STATE,
} from "./actionTypes"

// Get Categories
export const getCategories = (companyId) => {
  return {
    type: GET_CATEGORIES,
    payload: { companyId },
  }
}

export const getCategoriesSuccessful = categories => {
  return {
    type: GET_CATEGORIES_SUCCESSFUL,
    payload: categories,
  }
}

export const getCategoriesFailed = error => {
  return {
    type: GET_CATEGORIES_FAILED,
    payload: error,
  }
}

// Get Subcategories
export const getSubcategories = (categoryId) => {
  return {
    type: GET_SUBCATEGORIES,
    payload: { categoryId },
  }
}

export const getSubcategoriesSuccessful = subcategories => {
  return {
    type: GET_SUBCATEGORIES_SUCCESSFUL,
    payload: subcategories,
  }
}

export const getSubcategoriesFailed = error => {
  return {
    type: GET_SUBCATEGORIES_FAILED,
    payload: error,
  }
}

// Get Varieties
export const getVarieties = (subcategoryId) => {
  return {
    type: GET_VARIETIES,
    payload: { subcategoryId },
  }
}

export const getVarietiesSuccessful = varieties => {
  return {
    type: GET_VARIETIES_SUCCESSFUL,
    payload: varieties,
  }
}

export const getVarietiesFailed = error => {
  return {
    type: GET_VARIETIES_FAILED,
    payload: error,
  }
}

// Add Quality Rebate Schedule
export const addQualityRebateSchedule = (schedule, uploadedFile = null) => {
  return {
    type: ADD_QUALITY_REBATE_SCHEDULE,
    payload: { schedule, uploadedFile },
  }
}

export const addQualityRebateScheduleSuccessful = schedule => {
  return {
    type: ADD_QUALITY_REBATE_SCHEDULE_SUCCESSFUL,
    payload: schedule,
  }
}

export const addQualityRebateScheduleFailed = error => {
  return {
    type: ADD_QUALITY_REBATE_SCHEDULE_FAILED,
    payload: error,
  }
}

// Clear State
export const clearQualityRebateState = () => {
  return {
    type: CLEAR_QUALITY_REBATE_STATE,
  }
}
