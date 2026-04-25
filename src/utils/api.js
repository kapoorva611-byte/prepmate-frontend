import axios from 'axios'

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
})

// Automatically add token to every request
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token')
  if (token) {
    req.headers.authorization = `Bearer ${token}`
  }
  return req
})

// Auth routes
export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)

// Interview routes
export const generateQuestions = (data) => API.post('/interview/generate-questions', data)
export const evaluateAnswer = (data) => API.post('/interview/evaluate-answer', data)
export const startInterview = (data) => API.post('/interview/start', data)
export const saveQuestion = (data) => API.post('/interview/save-question', data)
export const completeInterview = (data) => API.post('/interview/complete', data)
export const getHistory = (userId) => API.get(`/interview/history/${userId}`)