import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Predefined DummyJSON users
const PRE_DEFINED_USERS = [
  { username: "emilys", password: "emilyspass" },
  { username: "kminchelle", password: "0lelplR" },
  { username: "atuny0", password: "9uQFF1Lh" },
  { username: "hbingley1", password: "CQutx25i8r" },
  { username: "rshawe2", password: "OWsTbMUgFc" },
];

// Get initial state from localStorage
const getInitialState = () => {
  const token = localStorage.getItem("jwt_token");
  const user = localStorage.getItem("user");
  
  return {
    user: user ? JSON.parse(user) : null,
    token: token || null,
    loading: false,
    error: null,
    isAuthenticated: !!token,
  };
};

// Login Async Thunk
export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      // Check if it's a predefined user first
      const predefinedUser = PRE_DEFINED_USERS.find(
        u => u.username === credentials.username && u.password === credentials.password
      );

      if (predefinedUser) {
        // Try actual API for predefined users
        try {
          const response = await axios.post(
            "https://dummyjson.com/auth/login",
            {
              username: credentials.username,
              password: credentials.password,
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
            }
          );

          // Store in localStorage
          localStorage.setItem("jwt_token", response.data.token);
          localStorage.setItem("user", JSON.stringify(response.data));
          
          return response.data;
        } catch (apiError) {
          // If API fails, create mock response
          console.log("API failed, creating mock response");
        }
      }

      // For demo purposes, allow any user with proper credentials
      // In real app, this would be replaced with actual backend
      const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify({
          username: credentials.username,
          exp: Date.now() + 86400000,
        })
      )}`;

      const userData = {
        id: Date.now(),
        username: credentials.username,
        email: `${credentials.username}@example.com`,
        firstName: credentials.username.charAt(0).toUpperCase() + credentials.username.slice(1),
        lastName: "User",
        gender: "male",
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${credentials.username}`,
        token: mockToken,
      };

      // Store in localStorage
      localStorage.setItem("jwt_token", mockToken);
      localStorage.setItem("user", JSON.stringify(userData));

      return userData;
    } catch (error) {
      console.error("Login error:", error);
      return rejectWithValue(
        error.response?.data?.message || 
        "Invalid credentials. Try: emilys / emilyspass"
      );
    }
  }
);

// Register Async Thunk
export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      // For demo, we'll use DummyJSON's add endpoint
      const response = await axios.post(
        "https://dummyjson.com/users/add",
        {
          username: userData.username,
          email: userData.email,
          password: userData.password,
          firstName: userData.firstName || userData.username,
          lastName: userData.lastName || "User",
        }
      );

      // Note: DummyJSON's add doesn't persist, so we'll store locally
      const users = JSON.parse(localStorage.getItem("registeredUsers") || "[]");
      users.push({
        ...userData,
        id: Date.now(),
      });
      localStorage.setItem("registeredUsers", JSON.stringify(users));

      return {
        ...response.data,
        message: "Registration successful! You can now login with your credentials.",
      };
    } catch (error) {
      console.error("Register error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Registration failed. Please try again."
      );
    }
  }
);

// Logout Action
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  localStorage.removeItem("jwt_token");
  localStorage.removeItem("user");
  return null;
});

const authSlice = createSlice({
  name: "auth",
  initialState: getInitialState(),
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        // Don't auto-login after registration
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;