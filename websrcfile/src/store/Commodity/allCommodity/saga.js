import { call, put, takeEvery, all, fork } from "redux-saga/effects"
import {
  GET_ALL_USER_COMMODITIES,
  UPDATE_USER_COMMODITY,
  DELETE_USER_COMMODITY,
} from "./actionTypes"
import {
  getAllUserCommoditiesSuccessful,
  getAllUserCommoditiesFailed,
  updateUserCommoditySuccessful,
  updateUserCommodityFailed,
  deleteUserCommoditySuccessful,
  deleteUserCommodityFailed,
} from "./actions"
import {
  getJwtAllUserCommodities,
  putJwtUpdateUserCommodity,
  putJwtUpdateCategory,
  putJwtUpdateSubcategory,
  putJwtUpdateVariety,
  deleteJwtUserCommodity,
} from "../../../helpers/fakebackend_helper"

// Get All User Commodities
function* getAllUserCommodities() {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(getJwtAllUserCommodities)
      yield put(getAllUserCommoditiesSuccessful(response))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(getAllUserCommoditiesFailed(errMsg))
  }
}

// Update User Commodity
function* updateUserCommodity({ payload: { commodity } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      // Make separate API calls for category, subcategory, and variety
      // All three need to be updated as they are separate entities
      
      if (commodity.category_id && commodity.category_name) {
        yield call(putJwtUpdateCategory, commodity.category_id, {
          category_name: commodity.category_name
        });
      }
      
      if (commodity.subcategory_id && commodity.subcategory_name) {
        yield call(putJwtUpdateSubcategory, commodity.subcategory_id, {
          subcategory_name: commodity.subcategory_name
        });
      }
      
      if (commodity.id && commodity.variety_name) {
        yield call(putJwtUpdateVariety, commodity.id, {
          variety_name: commodity.variety_name
        });
      }
      
      // Return success with the original commodity data
      yield put(updateUserCommoditySuccessful(commodity))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(updateUserCommodityFailed(errMsg))
  }
}

// Delete User Commodity
function* deleteUserCommodity({ payload: { commodityId } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      yield call(deleteJwtUserCommodity, commodityId)
      yield put(deleteUserCommoditySuccessful(commodityId))
    }
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(deleteUserCommodityFailed(errMsg))
  }
}

export function* watchGetAllUserCommodities() {
  yield takeEvery(GET_ALL_USER_COMMODITIES, getAllUserCommodities)
}

export function* watchUpdateUserCommodity() {
  yield takeEvery(UPDATE_USER_COMMODITY, updateUserCommodity)
}

export function* watchDeleteUserCommodity() {
  yield takeEvery(DELETE_USER_COMMODITY, deleteUserCommodity)
}

function* AllCommoditiesSaga() {
  yield all([
    fork(watchGetAllUserCommodities),
    fork(watchUpdateUserCommodity),
    fork(watchDeleteUserCommodity),
  ])
}

export default AllCommoditiesSaga
