import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createEntitySlice } from "./createEntitySlice.js";
import { sessionReducer, setSession } from "./session.js";

export const entitySlices = {
  products: createEntitySlice("products"),
  orders: createEntitySlice("orders"),
  shipments: createEntitySlice("shipments"),
  "shipment-items": createEntitySlice("shipment-items"),
};

const reducer = combineReducers({
  session: sessionReducer,
  ...Object.fromEntries(Object.entries(entitySlices).map(([name, slice]) => [name, slice.reducer])),
});

export const store = configureStore({
  reducer(state, action) {
    if (setSession.match(action) && state?.session.user?.id !== action.payload?.id) {
      state = { session: state?.session };
    }
    return reducer(state, action);
  },
});
