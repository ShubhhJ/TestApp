export interface RawProduct {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  images: string[];
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
}

export interface Instructor {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
}

export interface CourseViewModel {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  price: number;
  rating: number;
  category: string;
  instructorName: string;
  instructor?: Instructor;
  enrollmentCount: number;
}

export interface CourseDetail extends CourseViewModel {
  syllabus?: string[];
  duration?: string;
  level?: string;
}
