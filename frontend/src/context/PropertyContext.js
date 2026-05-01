import React, { createContext, useReducer, useContext } from 'react';
import api from '../utils/api';

/**
 * Property Context
 * Manages marketplace discovery, wishlists, and agent listings.
 */

const PropertyContext = createContext();

const initialState = {
  nearby: [],
  searchResults: [],
  saved: [],
  myProperties: [],
  loading: false,
  error: null,
  filters: {
    priceRange: [0, 50000000], // 0 to 5 Cr
    bhk: null,
    type: null,
    radius: 5000, // 5km
  },
};

const propertyReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_NEARBY':
      return { ...state, nearby: action.payload, loading: false };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload, loading: false };
    case 'SET_SAVED':
      return { ...state, saved: action.payload, loading: false };
    case 'SET_MY_PROPERTIES':
      return { ...state, myProperties: action.payload, loading: false };
    case 'TOGGLE_SAVE_SUCCESS':
      const isSaved = state.saved.find(p => p._id === action.payload._id);
      return {
        ...state,
        saved: isSaved 
          ? state.saved.filter(p => p._id !== action.payload._id)
          : [...state.saved, action.payload]
      };
    case 'UPDATE_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
};

export const PropertyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(propertyReducer, initialState);

  // 1. Fetch Nearby Properties (Discovery)
  const fetchNearby = async (coords) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.get('/properties/nearby', {
        params: {
          lat: coords.latitude,
          lng: coords.longitude,
          radius: state.filters.radius,
          minPrice: state.filters.priceRange[0],
          maxPrice: state.filters.priceRange[1],
          bhk: state.filters.bhk,
          type: state.filters.type,
        }
      });
      if (data.success) {
        dispatch({ type: 'SET_NEARBY', payload: data.data });
      }
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  };

  // 2. Toggle Save Property
  const toggleSave = async (property) => {
    try {
      const { data } = await api.post(`/properties/${property._id}/save`);
      if (data.success) {
        dispatch({ type: 'TOGGLE_SAVE_SUCCESS', payload: property });
      }
    } catch (e) {
      console.error('[PROPERTY] Save failed:', e.message);
    }
  };

  // 3. Agent: Fetch My Listings
  const fetchMyProperties = async (status = 'approved') => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.get('/agents/properties', { params: { status } });
      if (data.success) {
        dispatch({ type: 'SET_MY_PROPERTIES', payload: data.data });
      }
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  };

  return (
    <PropertyContext.Provider value={{ ...state, fetchNearby, toggleSave, fetchMyProperties, dispatch }}>
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperties = () => useContext(PropertyContext);
