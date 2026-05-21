import { combineReducers } from "@reduxjs/toolkit";
import ApiServices from "./api";

export const apiReducer = combineReducers({
  [ApiServices.reducerPath]: ApiServices.reducer,
});
