export interface JobRole {
  id: string;
  title: string;
  category: string;
}

export class JobRolesService {
  private static readonly JOB_ROLES: JobRole[] = [
    // Technology & Development
    { id: 'frontend-developer', title: 'Frontend Developer', category: 'Technology' },
    { id: 'backend-developer', title: 'Backend Developer', category: 'Technology' },
    { id: 'full-stack-developer', title: 'Full Stack Developer', category: 'Technology' },
    { id: 'data-scientist', title: 'Data Scientist', category: 'Technology' },
    { id: 'devops-engineer', title: 'DevOps Engineer', category: 'Technology' },

    // Design & Creative
    { id: 'ui-ux-designer', title: 'UI/UX Designer', category: 'Design' },
    { id: 'graphic-designer', title: 'Graphic Designer', category: 'Design' },
    { id: 'product-designer', title: 'Product Designer', category: 'Design' },

    // Business & Marketing
    { id: 'digital-marketer', title: 'Digital Marketer', category: 'Marketing' },
    { id: 'content-creator', title: 'Content Creator', category: 'Marketing' },
    { id: 'social-media-manager', title: 'Social Media Manager', category: 'Marketing' },
    { id: 'seo-specialist', title: 'SEO Specialist', category: 'Marketing' },

    // Writing & Communication
    { id: 'technical-writer', title: 'Technical Writer', category: 'Writing' },
    { id: 'copywriter', title: 'Copywriter', category: 'Writing' },
    { id: 'translator', title: 'Translator', category: 'Writing' },
  ];

  /**
   * Get all available job roles
   */
  static getAllRoles(): JobRole[] {
    return [...this.JOB_ROLES];
  }

  /**
   * Get job roles grouped by category
   */
  static getRolesByCategory(): Record<string, JobRole[]> {
    return this.JOB_ROLES.reduce((acc, role) => {
      if (!acc[role.category]) {
        acc[role.category] = [];
      }
      acc[role.category].push(role);
      return acc;
    }, {} as Record<string, JobRole[]>);
  }

  /**
   * Get a specific role by ID
   */
  static getRoleById(id: string): JobRole | undefined {
    return this.JOB_ROLES.find(role => role.id === id);
  }

  /**
   * Search roles by title
   */
  static searchRoles(query: string): JobRole[] {
    const lowercaseQuery = query.toLowerCase();
    return this.JOB_ROLES.filter(role =>
      role.title.toLowerCase().includes(lowercaseQuery)
    );
  }

  /**
   * Get roles for a specific category
   */
  static getRolesBySpecificCategory(category: string): JobRole[] {
    return this.JOB_ROLES.filter(role => role.category === category);
  }

  /**
   * Get all unique categories
   */
  static getCategories(): string[] {
    const categories = [...new Set(this.JOB_ROLES.map(role => role.category))];
    return categories.sort();
  }
}