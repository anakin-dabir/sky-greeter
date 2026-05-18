declare module "*.png";
declare module "*.jpg";
declare module "*.jpeg";
declare module "*.gif";
declare module "*.svg";

declare module "@ui/store/slice" {
  import { Reducer, ActionCreatorWithPayload, ActionCreatorWithoutPayload } from "@reduxjs/toolkit";

  export interface PersistState {
    version: number;
    rehydrated: boolean;
  }

  export interface AuthState {
    user: {
      _id: string;
      img_url: string;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
      phoneNo: string;
      profile: {
        specialRequest: string;
        bio: string;
      };
      userPreferences: {
        timezone: string;
      };
      notificationPreferences: {};
      address: {
        address: string;
        city: string;
        country: string;
      };
      [key: string]: any;
    } | null;
    sessionValid: boolean;
    sessionInvalid: boolean;
    accessToken: string | null;
    loading: boolean;
    _persist?: PersistState;
  }

  export interface OptionState {
    isLoading: boolean;
    [key: string]: any;
  }

  export interface CommonState {
    [key: string]: any;
  }

  export const authSlice: Reducer<AuthState>;
  export const optionSlice: Reducer<OptionState>;
  export const stateSlice: Reducer<CommonState>;
  export const chatSlice: Reducer<CommonState>;
  export const callSlice: Reducer<CommonState>;

  export const loginReducer: ActionCreatorWithPayload<{ user: any; accessToken?: string }>;
  export const setAccessToken: ActionCreatorWithPayload<any>;
  export const setLoading: ActionCreatorWithPayload<boolean>;
  export const logoutReducer: ActionCreatorWithoutPayload;
  export const optionLoadingReducer: ActionCreatorWithPayload<boolean>;
  export const updateUserReducer = ActionCreatorWithPayload<any>;
}
