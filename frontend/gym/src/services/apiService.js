import { fetchWithRefresh, getRequestOptions } from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Class API endpoints
export async function getClasses() {
  const response = await fetchWithRefresh(`${API_URL}/classes`, getRequestOptions('GET'));
  return response.json();
}

export async function getClass(id) {
  const response = await fetchWithRefresh(`${API_URL}/classes/${id}`, getRequestOptions('GET'));
  return response.json();
}

export async function createClass(classData) {
  const response = await fetchWithRefresh(`${API_URL}/classes`, getRequestOptions('POST', classData));
  return response.json();
}

export async function updateClass(id, classData) {
  const response = await fetchWithRefresh(`${API_URL}/classes/${id}`, getRequestOptions('PUT', classData));
  return response.json();
}

export async function deleteClass(id) {
  const response = await fetchWithRefresh(`${API_URL}/classes/${id}`, getRequestOptions('DELETE'));
  return response.json();
}

// Member API endpoints
export async function getMembers() {
  const response = await fetchWithRefresh(`${API_URL}/members`, getRequestOptions('GET'));
  return response.json();
}

export async function getMember(id) {
  const response = await fetchWithRefresh(`${API_URL}/members/${id}`, getRequestOptions('GET'));
  return response.json();
}

export async function createMember(memberData) {
  const response = await fetchWithRefresh(`${API_URL}/members`, getRequestOptions('POST', memberData));
  return response.json();
}

export async function updateMember(id, memberData) {
  const response = await fetchWithRefresh(`${API_URL}/members/${id}`, getRequestOptions('PUT', memberData));
  return response.json();
}

export async function deleteMember(id) {
  const response = await fetchWithRefresh(`${API_URL}/members/${id}`, getRequestOptions('DELETE'));
  return response.json();
}

// Trainer API endpoints
export async function getTrainers() {
  const response = await fetchWithRefresh(`${API_URL}/trainers`, getRequestOptions('GET'));
  return response.json();
}

export async function getTrainer(id) {
  const response = await fetchWithRefresh(`${API_URL}/trainers/${id}`, getRequestOptions('GET'));
  return response.json();
}

export async function createTrainer(trainerData) {
  const response = await fetchWithRefresh(`${API_URL}/trainers`, getRequestOptions('POST', trainerData));
  return response.json();
}

export async function updateTrainer(id, trainerData) {
  const response = await fetchWithRefresh(`${API_URL}/trainers/${id}`, getRequestOptions('PUT', trainerData));
  return response.json();
}

export async function deleteTrainer(id) {
  const response = await fetchWithRefresh(`${API_URL}/trainers/${id}`, getRequestOptions('DELETE'));
  return response.json();
}

// Payment API endpoints
export async function getPayments() {
  const response = await fetchWithRefresh(`${API_URL}/payments`, getRequestOptions());
  return response.json();
}

export async function getPayment(id) {
  const response = await fetchWithRefresh(`${API_URL}/payments/${id}`, getRequestOptions());
  return response.json();
}

export async function createPayment(paymentData) {
  const response = await fetchWithRefresh(`${API_URL}/payments`, getRequestOptions('POST', paymentData));
  return response.json();
}

export async function updatePayment(id, paymentData) {
  const response = await fetchWithRefresh(`${API_URL}/payments/${id}`, getRequestOptions('PUT', paymentData));
  return response.json();
}