import { USER_ROLES } from "@config/config/roles.config";
import { Dayjs } from "dayjs";
import { Stack } from "expo-router";
import { ComponentProps } from "react";

type Airport = {
  name: string;
  city: string;
  iata: string;
  country?: string;
  lat: number;
  lon: number;
};

type NativeStackScreenOptions = NonNullable<ComponentProps<typeof Stack.Screen>["options"]>;

type ROLES = keyof typeof USER_ROLES;

type DateRange = {
  start: Date;
  end: Date;
};

export type Date = Dayjs | Date | null;

export interface BookingCard {
  _id: string;
  serviceType?: string;
  flight: {
    airport: {
      name: string;
      code: string;
      city: string;
    };
    type: string;
    flightNo: string;
    airline: string;
    dateTime: string;
  };
  status: string;
  subStatus: string;
  concierge?: {
    firstName: string;
    lastName: string;
    img_url?: string;
  };
  user?: {
    firstName: string;
    lastName: string;
    img_url?: string;
  };
  reviews?: {
    userReview?: number;
  };
  cancellation?: {
    requested: boolean;
  };
  price?: {
    basePrice: number;
    currency: string;
  };
}

export interface User {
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
  address: {
    address: string;
    city: string;
    country: string;
  };
}

export type User = {
  role?: string;
  email?: string;
  phoneNo?: string;
  img_url?: string;
  firstName: string;
  lastName?: string;
};

export type Coords = { latitude: number; longitude: number };

export type Booking = BookingCard & {
  reservationType: string;
  passenger: {
    firstName: string;
    lastName: string;
    gender: string;
    age: number;
    language: string;
    email: string;
    phoneNo: string;
    note: string;
  };
  createdAt: string;
  bookingId?: string;
  
};
