import { takeEvery, fork, put, all, call } from "redux-saga/effects"

//Account Redux states
import { ADD_COMPANY_USER } from "./actionTypes"
import { addCompanyUserSuccessful, addCompanyUserFailed } from "./actions"

//Include Both Helper File with needed methods
//import { getFirebaseBackend } from "../../../helpers/firebase_helper"
import {
  postJwtAddCompanyUser,
} from "../../../helpers/fakebackend_helper"

// initialize relavant method of both Auth
//const fireBaseBackend = getFirebaseBackend()

// Is user register successfull then direct plot user in redux.
function* addCompanyUser({ payload: { user } }) {
  console.log("using the following url for add company user: ")
  try {
    console.log("Trying to add company user (within try block)")
    /* if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const response = yield call(
        fireBaseBackend.registerUser,
        user.email,
        user.password
      )
      yield put(addCompanyUserSuccessful(response))
    } */  
      if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
        const response = yield call(postJwtAddCompanyUser, user)
        yield put(addCompanyUserSuccessful(response))
    } 
  } catch (error) {
    const errMsg =
      (error && error.response && error.response.data && error.response.data.message) ||
      (error && error.message) ||
      String(error);
    yield put(addCompanyUserFailed(errMsg))
  }
}

export function* watchUserRegister() {
  yield takeEvery(ADD_COMPANY_USER, addCompanyUser)
}

function* addUserSaga() {
  yield all([fork(watchUserRegister)])
}

export default addUserSaga
