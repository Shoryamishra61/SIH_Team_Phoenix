declare namespace Express {
  export interface Request {
    user?: { // Adjust this type based on your actual user object structure
      id: string;
      email: string;
      role: string;
      // Add other relevant user properties
    };
  }
}
