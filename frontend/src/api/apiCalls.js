import axios from "axios";
import { EXPIRED_JWT_STATUS } from "../constants/constants";

export const controllers = {
  AUTH: "Auth",
  PACKAGE: "Package",
  USER: "User",
  WAREHOUSE: "WareHouse",
  COURIER: "CourierTask",
  ADMIN: "Admin",
};

export const endpoints = {
  registerUser: `${controllers.AUTH}/register`,
  loginUser: `${controllers.AUTH}/login`,
  createPackage: `${controllers.PACKAGE}`,
  trackPackage: `${controllers.PACKAGE}/track`,
  shippingFees: `${controllers.PACKAGE}/shippingFees`,
  getAllByUser: `${controllers.PACKAGE}/getAllByUser`,
  getUserById: `${controllers.USER}`,
  updateUser: `${controllers.USER}`,
  deleteUser: `${controllers.USER}`,
  unassignedPrebooked: `${controllers.WAREHOUSE}/unassignedPrebooked`,
  assignforpickup: `${controllers.WAREHOUSE}/assignforpickup`,
  assignfordelivery: `${controllers.WAREHOUSE}/assignfordelivery`,
  receivetowarehouse: `${controllers.WAREHOUSE}/receivetowarehouse`,
  warehousePackages: `${controllers.WAREHOUSE}/packages`,
  couriers: `${controllers.WAREHOUSE}/couriers`,
  warehouseCounts: `${controllers.WAREHOUSE}/counts`,
  pickuptasks: `${controllers.COURIER}/pickuptasks`,
  deliverytasks: `${controllers.COURIER}/deliverytasks`,
  pickuppackage: `${controllers.COURIER}/pickuppackage`,
  pickupfromwarehouse: `${controllers.COURIER}/pickupfromwarehouse`,
  deliver: `${controllers.COURIER}/deliver`,
  history: `${controllers.COURIER}/history`,
  fail: `${controllers.COURIER}/fail`,
  updatePackage: `${controllers.PACKAGE}/update`,
  adminUsers: `${controllers.ADMIN}/users`,
  adminCars: `${controllers.ADMIN}/cars`,
  adminPackages: `${controllers.ADMIN}/packages`,
  adminReassign: `${controllers.ADMIN}/packages/reassign`,
  adminShippingFees: `${controllers.ADMIN}/shippingfees`,
  adminActiveCourierTasks: `${controllers.ADMIN}/couriertasks/active`,
  adminWarehouseStat: `${controllers.ADMIN}/warehousehourlystat`,
  adminCarsStat: `${controllers.ADMIN}/carsstat`,
  adminCourierStats: `${controllers.ADMIN}/courierstats`,
  adminAvgDeliveryTime: `${controllers.ADMIN}/avgdeliverytime`,
  adminCounts: `${controllers.ADMIN}/counts`,

};

export const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://localhost:7259/api",
  headers: { "Content-Type": "application/json" },
});

function apiError(error) {
  const data = error.response?.data;
  let message = "A kérés nem sikerült. Ellenőrizd a szerverkapcsolatot!";
  if (error.response?.status === EXPIRED_JWT_STATUS) {
    message = "A munkamenet lejárt, jelentkezz be újra!";
  } else if (typeof data === "string") {
    message = data;
  } else if (data?.errors) {
    message = "Ellenőrizd a megadott adatokat!";
  } else if (data?.detail) {
    message = data.detail;
  }
  const result = new Error(message);
  result.status = error.response?.status;
  result.errors = {};
  for (const [key, messages] of Object.entries(data?.errors || {})) {
    const field = key.charAt(0).toLowerCase() + key.slice(1);
    result.errors[field] = messages.join(" ");
  }
  return result;
}

export const getData = async (endpoint, query = {}) => {
  try {
    const result = await instance.get(`/${endpoint}`, { params: query });
    return result.data;
  } catch (error) {
    throw apiError(error);
  }
};

export const postData = async (endpoint, data) => {
  try {
    const result = await instance.post(endpoint, data);
    return result.data;
  } catch (error) {
    throw apiError(error);
  }
};

export const putData = async (endpoint, data) => {
  try {
    const result = await instance.put(endpoint, data);
    return result.data;
  } catch (error) {
    throw apiError(error);
  }
};

export const deleteData = async (endpoint, query) => {
  try {
    const result = await instance.delete(`/${endpoint}`, { params: query });
    return result.data;
  } catch (error) {
    throw apiError(error);
  }
};
