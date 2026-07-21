import {
  CREATE_NEW_CONTRACT,
  CREATE_NEW_CONTRACT_SUCCESSFUL,
  CREATE_NEW_CONTRACT_FAILED,
  CLEAR_CREATE_CONTRACT_STATE,
  GET_USERS_BY_ENTITY_IDS,
  GET_USERS_BY_ENTITY_IDS_SUCCESSFUL,
  GET_USERS_BY_ENTITY_IDS_FAILED,
} from "./actionTypes"

const initialState = {
  contract: null,
  loading: false,
  error: null,
  sellerRepresentatives: [],
  buyerRepresentatives: [],
  sellerBrokerRepresentatives: [],
  buyerBrokerRepresentatives: [],
  usersLoading: false,
  usersError: null,
}

const createNewContract = (state = initialState, action) => {
  switch (action.type) {
    case CREATE_NEW_CONTRACT:
      return {
        ...state,
        loading: true,
        error: null,
      }

    case CREATE_NEW_CONTRACT_SUCCESSFUL:
      return {
        ...state,
        loading: false,
        contract: action.payload,
        error: null,
      }

    case CREATE_NEW_CONTRACT_FAILED:
      return {
        ...state,
        loading: false,
        error: action.payload,
      }

    case CLEAR_CREATE_CONTRACT_STATE:
      return {
        ...initialState,
      }

    case GET_USERS_BY_ENTITY_IDS:
      return {
        ...state,
        usersLoading: true,
        usersError: null,
      }

    case GET_USERS_BY_ENTITY_IDS_SUCCESSFUL:
      const { users, fieldType } = action.payload
      console.log('Users received for', fieldType, ':', users)
      return {
        ...state,
        usersLoading: false,
        [fieldType]: Array.isArray(users) ? users : [],
        usersError: null,
      }

    case GET_USERS_BY_ENTITY_IDS_FAILED:
      return {
        ...state,
        usersLoading: false,
        usersError: action.payload,
      }

    default:
      return state
  }
}

export default createNewContract
