// Base URL of the utep-backend API. Set EXPO_PUBLIC_API_URL in a .env file.
// Android emulators reach the host machine through http://10.0.2.2:3000.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
