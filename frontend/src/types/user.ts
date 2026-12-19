export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  headline: string;
  location: string;
  about: string;
  avatarUrl: string;
  coverUrl: string;
  coverDesign?: string;
  school?: string;
  industry?: string;
  openToWork?: boolean;
  verified?: boolean;
  premium?: boolean;
  urlSlug?: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  createdAt: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  startYear: string;
  endYear: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  headline: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}