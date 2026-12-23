export interface UniversitySummary {
  id: string;
  name: string;
}

// Faculties and departments of one university, used by the registration form.
export interface UniversityTree {
  id: string;
  name: string;
  faculties: { id: string; name: string; departments: { id: string; name: string }[] }[];
}
