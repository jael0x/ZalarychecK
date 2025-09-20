export interface Role {
  id: string;
  title: string;
  category: string;
}

export class RolesService {
  private static readonly ROLES: Role[] = [
    // Technology & Development
    { id: 'a9f7b8c9', title: 'Frontend Developer', category: 'Technology' },
    { id: 'b9c8d7e6', title: 'Backend Developer', category: 'Technology' },
    { id: 'c9d8e7f6', title: 'Full Stack Developer', category: 'Technology' },
    { id: 'd8e7f6g5', title: 'Data Scientist', category: 'Technology' },
    { id: 'e7f6g5h4', title: 'DevOps Engineer', category: 'Technology' },

    // Design & Creative
    { id: 'f6g5h4i3', title: 'UI/UX Designer', category: 'Design' },
    { id: 'g5h4i3j2', title: 'Graphic Designer', category: 'Design' },
    { id: 'h4i3j2k1', title: 'Product Designer', category: 'Design' },

    // Business & Marketing
    { id: 'i3j2k1l0', title: 'Digital Marketer', category: 'Marketing' },
    { id: 'j2k1l0m9', title: 'Content Creator', category: 'Marketing' },
    { id: 'k1l0m9n8', title: 'Social Media Manager', category: 'Marketing' },
    { id: 'l0m9n8o7', title: 'SEO Specialist', category: 'Marketing' },

    // Writing & Communication
    { id: 'm9n8o7p6', title: 'Technical Writer', category: 'Writing' },
    { id: 'n8o7p6q5', title: 'Copywriter', category: 'Writing' },
    { id: 'o7p6q5r4', title: 'Translator', category: 'Writing' },
  ];

  /**
   * Get all available job roles
   */
  static getAllRoles(): Role[] {
    return [...this.ROLES];
  }

  /**
   * Get job roles grouped by category
   */
  static getRolesByCategory(): Record<string, Role[]> {
    return this.ROLES.reduce((acc, role) => {
      if (!acc[role.category]) {
        acc[role.category] = [];
      }
      acc[role.category].push(role);
      return acc;
    }, {} as Record<string, Role[]>);
  }

  /**
   * Get a specific role by ID
   */
  static getRoleById(id: string): Role | undefined {
    return this.ROLES.find(role => role.id === id);
  }

  /**
   * Search roles by title
   */
  static searchRoles(query: string): Role[] {
    const lowercaseQuery = query.toLowerCase();
    return this.ROLES.filter(role =>
      role.title.toLowerCase().includes(lowercaseQuery)
    );
  }

  /**
   * Get roles for a specific category
   */
  static getRolesBySpecificCategory(category: string): Role[] {
    return this.ROLES.filter(role => role.category === category);
  }

  /**
   * Get all unique categories
   */
  static getCategories(): string[] {
    const categories = [...new Set(this.ROLES.map(role => role.category))];
    return categories.sort();
  }
}