import {
  GET_PARTY_SEARCH,
  GET_PARTY_SEARCH_SUCCESSFUL,
  GET_PARTY_SEARCH_FAILED,
  ADD_PARTY,
  ADD_PARTY_SUCCESSFUL,
  ADD_PARTY_FAILED,
  CLEAR_PARTY_STATE,
} from "./actionTypes"

const initialState = {
  searchResults: [],
  loading: false,
  error: null,
  addError: null,
  success: false,
  addedParty: null,
}

const addPartyReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_PARTY_SEARCH:
      return {
        ...state,
        loading: true,
        error: null,
        searchResults: [],
      }
    case GET_PARTY_SEARCH_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        searchResults: action.payload,
        error: null,
      }
    case GET_PARTY_SEARCH_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }
    case ADD_PARTY:
      return {
        ...state,
        loading: true,
        addError: null,
        success: false,
      }
    case ADD_PARTY_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        addedParty: action.payload,
        success: true,
        addError: null,
      }
    case ADD_PARTY_FAILED:
      return {
        ...state,
        loading: false,
        addError: action.payload,
        success: false,
      }
    case CLEAR_PARTY_STATE:
      return {
        ...state,
        searchResults: [],
        loading: false,
        error: null,
        addError: null,
        success: false,
        addedParty: null,
      }
    default:
      return { ...state }
  }
}

export default addPartyReducer
