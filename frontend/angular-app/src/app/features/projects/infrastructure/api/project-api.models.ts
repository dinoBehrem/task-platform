export interface ProjectApiModel {
  id: string;
  name: string;
  description: string;
  teamId: string;
}

export interface CreateProjectApiModel {
  name: string;
  description: string;
  teamId: string;
}
