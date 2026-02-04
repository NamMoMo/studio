export type Student = {
  name: string;
  address: string;
  distance: number; // in kilometers
  duration: number; // in minutes
};

export type State = {
  students?: Student[];
  message?: string;
}

export type ManualStudentInput = {
  name: string;
  address: string;
};
