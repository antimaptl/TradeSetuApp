import { call, put, takeEvery, takeLatest } from "redux-saga/effects";

// Login Redux States
import { LOGIN_USER, LOGOUT_USER, SOCIAL_LOGIN } from "./actionTypes";
import { apiError, loginSuccess, logoutUserSuccess } from "./actions";

//Include Both Helper File with needed methods
import { getFirebaseBackend } from "../../../helpers/firebase_helper";
import {
  postFakeLogin,
  postJwtLogin,
  postSocialLogin,
} from "../../../helpers/fakebackend_helper";
import authService from "../../../services/authService";

const fireBaseBackend = getFirebaseBackend();


function* loginUser({ payload: { user, history } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const response = yield call(
        fireBaseBackend.loginUser,
        user.email,
        user.password
      );
      yield put(loginSuccess(response));
      } else if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
        // Use authService for secure authentication with HttpOnly cookies
        const response = yield call(
          authService.login.bind(authService),
          user.email,
          user.password
        );
        
        // authService stores accessToken and sessionId in memory
        // refreshToken is automatically stored in HttpOnly cookie by backend
        
        // Extract user data from response
        const userData = response && response.user ? response.user : response;
        
        // Store only user data in localStorage (not tokens)
        localStorage.setItem("authUser", JSON.stringify(userData));
        
        // Dispatch custom event to notify navbar
        window.dispatchEvent(new Event('authChange'));
        
        yield put(loginSuccess(userData));
    } else if (process.env.REACT_APP_DEFAULTAUTH === "fake") {
      const response = yield call(postFakeLogin, {
        email: user.email,
        password: user.password,
      });
      localStorage.setItem("authUser", JSON.stringify(response));
      
      // Dispatch custom event to notify navbar
      window.dispatchEvent(new Event('authChange'));
      
      yield put(loginSuccess(response));
    }
    history('/dashboard');
  } catch (error) {
    // Handle different error response structures
    let errMsg = "An error occurred. Please try again.";
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 500) {
        errMsg = "Server error occurred. Please try again later or contact support.";
      } else if (data) {
        // Try different error message fields
        errMsg = data.error || data.message || data.msg || errMsg;
      }
    } else if (error.message) {
      // Network error or other client-side error
      errMsg = error.message;
    }
    
    yield put(apiError(errMsg));
  }
}



function* logoutUser({ payload: { history } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      // Use authService to logout (clears memory and HttpOnly cookie)
      yield call(authService.logout.bind(authService));
    } else if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const response = yield call(fireBaseBackend.logout);
      yield put(logoutUserSuccess(response));
    }
    
    // Clear user data from localStorage
    localStorage.removeItem("authUser");
    
    // Dispatch custom event to notify navbar
    window.dispatchEvent(new Event('authChange'));
    
    yield put(logoutUserSuccess());
    history('/login');
  } catch (error) {
    // Handle different error response structures
    let errMsg = "An error occurred during logout. Please try again.";
    
    if (error.response) {
      const { status, data } = error.response;
      
      if (status === 500) {
        errMsg = "Server error occurred. Please try again later.";
      } else if (data) {
        errMsg = data.error || data.message || data.msg || errMsg;
      }
    } else if (error.message) {
      errMsg = error.message;
    }
    
    yield put(apiError(errMsg));
  }
}

function* socialLogin({ payload: { type, history } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const fireBaseBackend = getFirebaseBackend();
      const response = yield call(fireBaseBackend.socialLoginUser, type);
      if (response) {
        history("/dashboard");
      } else {
        history("/login");
      }
      localStorage.setItem("authUser", JSON.stringify(response));
      yield put(loginSuccess(response));
    }
    if (response)
      history("/dashboard");
  } catch (error) {
    // Handle different error response structures
    let errMsg = "Social login failed. Please try again.";
    
    if (error.response) {
      const { status, data } = error.response;
      
      if (status === 500) {
        errMsg = "Server error occurred. Please try again later.";
      } else if (data) {
        errMsg = data.error || data.message || data.msg || errMsg;
      }
    } else if (error.message) {
      errMsg = error.message;
    }
    
    yield put(apiError(errMsg));
  }
}

function* authSaga() {
  yield takeEvery(LOGIN_USER, loginUser);
  yield takeLatest(SOCIAL_LOGIN, socialLogin);
  yield takeEvery(LOGOUT_USER, logoutUser);
}

export default authSaga;
