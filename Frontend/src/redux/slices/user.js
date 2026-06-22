
import { createSlice } from "@reduxjs/toolkit";

// Safe localStorage parsing
let storedUser = null;

try {
  const userData = localStorage.getItem("userData");

  if (userData && userData !== "undefined") {
    storedUser = JSON.parse(userData);
  }
} catch (error) {
  console.error("Invalid userData in localStorage");
  localStorage.removeItem("userData");
}

const initialState = {
  userData: storedUser,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserDetails: (state, action) => {
      state.userData = action.payload;
      localStorage.setItem(
        "userData",
        JSON.stringify(action.payload)
      );
    },

    clearUserDetails: (state) => {
      state.userData = null;
      localStorage.removeItem("userData");
    },
  },
});

export const {
  setUserDetails,
  clearUserDetails,
} = userSlice.actions;

export default userSlice.reducer;