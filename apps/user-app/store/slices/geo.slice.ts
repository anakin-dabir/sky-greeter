import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  liveCoords: null,
  currentLocation: {
    coords: null,
    address: null,
    timestamp: null,
  },
  status: {
    permission: "undetermined", // 'granted' | 'denied' | 'undetermined'
    isGPSEnabled: true,
    isLocating: false,
  },
  routeCache: {},
  otherUserLocation: {},
};

const geoSlice = createSlice({
  name: "geo",
  initialState,
  reducers: {
    setLiveCoords: (state, action) => {
      state.liveCoords = action.payload;
    },
    updateLocationData: (state, action) => {
      state.currentLocation = { ...state.currentLocation, ...action.payload };
    },
    updateSystemStatus: (state, action) => {
      state.status = { ...state.status, ...action.payload };
    },
    saveRouteCache: (state, action) => {
      const { bookingId, routeData } = action.payload;
      if (!state.routeCache) state.routeCache = {};
      state.routeCache[bookingId] = { ...routeData, savedAt: Date.now() };
    },
    removeRouteCache: (state, action) => {
      const bookingId = action.payload;
      if (state.routeCache[bookingId]) {
        delete state.routeCache[bookingId];
      }
    },
    clearRouteCache: state => {
      state.routeCache = {};
    },

    updateOtherUserLocation: (state, action) => {
      const { bookingId, coords } = action.payload;
      if (!state.otherUserLocation) state.otherUserLocation = {};
      state.otherUserLocation[bookingId] = { coords, lastUpdated: Date.now() };
    },

    removeOtherUserLocation: (state, action) => {
      const bookingId = action.payload;
      if (state.otherUserLocation[bookingId]) {
        delete state.otherUserLocation[bookingId];
      }
    },
    clearOtherUserLocation: state => {
      state.otherUserLocation = {};
    },
  },
});

export const {
  updateLocationData,
  updateSystemStatus,
  saveRouteCache,
  removeRouteCache,
  updateOtherUserLocation,
  removeOtherUserLocation,
  clearRouteCache,
  clearOtherUserLocation,
  setLiveCoords,
} = geoSlice.actions;
export default geoSlice.reducer;
