import { db } from '../config/database.js';
import { tags, todos, users } from './schema/index.js';
import { hashPassword } from '../lib/utils/hash.util.js';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data (in reverse order of dependencies)
    await db.delete(todos);
    await db.delete(tags);
    await db.delete(users);

    console.log('🗑️  Cleared existing data');

    // Seed admin user
    const adminPassword = await hashPassword('Admin123!');
    const [admin] = await db
      .insert(users)
      .values({
        email: 'admin@example.com',
        password: adminPassword,
        name: 'Admin User',
        role: 'ADMIN',
      })
      .returning();

    console.log('✅ Admin user created');
    console.log('   Email: admin@example.com');
    console.log('   Password: Admin123!');

    // Seed regular users
    const regularUsers = [];
    for (let i = 1; i <= 5; i++) {
      const password = await hashPassword(`User${i}123!`);
      const [user] = await db
        .insert(users)
        .values({
          email: `user${i}@example.com`,
          password,
          name: `User ${i}`,
          role: 'USER',
        })
        .returning();
      regularUsers.push(user);
      console.log(`✅ User ${i} created - Email: user${i}@example.com - Password: User${i}123!`);
    }

    // Seed tags
    const tagNames = [
      'Work',
      'Personal',
      'Urgent',
      'Important',
      'Shopping',
      'Health',
      'Learning',
      'Project',
      'Meeting',
      'Home',
    ];

    const createdTags = [];
    for (const tagName of tagNames) {
      const [tag] = await db
        .insert(tags)
        .values({
          name: tagName,
        })
        .returning();
      createdTags.push(tag);
    }

    console.log(`✅ Created ${createdTags.length} tags`);

    // Seed todos (distributed across users)
    const todoTemplates = [
      {
        title: 'Complete project documentation',
        description: 'Write comprehensive documentation for the new API',
        priority: 'HIGH' as const,
        completed: false,
      },
      {
        title: 'Review pull requests',
        description: 'Review and merge pending pull requests',
        priority: 'MEDIUM' as const,
        completed: false,
      },
      {
        title: 'Update dependencies',
        description: 'Update npm packages to latest versions',
        priority: 'LOW' as const,
        completed: true,
      },
      {
        title: 'Fix authentication bug',
        description: 'Resolve JWT token refresh issue',
        priority: 'HIGH' as const,
        completed: false,
      },
      {
        title: 'Prepare presentation',
        description: 'Create slides for team meeting',
        priority: 'MEDIUM' as const,
        completed: false,
      },
      {
        title: 'Code review meeting',
        description: 'Attend weekly code review session',
        priority: 'MEDIUM' as const,
        completed: true,
      },
      {
        title: 'Optimize database queries',
        description: 'Improve performance of slow queries',
        priority: 'HIGH' as const,
        completed: false,
      },
      {
        title: 'Write unit tests',
        description: 'Add test coverage for new features',
        priority: 'MEDIUM' as const,
        completed: false,
      },
      {
        title: 'Setup CI/CD pipeline',
        description: 'Configure automated deployment',
        priority: 'HIGH' as const,
        completed: true,
      },
      {
        title: 'Research new technologies',
        description: 'Explore latest frameworks and tools',
        priority: 'LOW' as const,
        completed: false,
      },
    ];

    let todoCount = 0;
    for (const user of [admin, ...regularUsers]) {
      // Create 6 todos per user
      for (let i = 0; i < 6; i++) {
        const template = todoTemplates[todoCount % todoTemplates.length];
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 30));

        await db.insert(todos).values({
          ...template,
          title: `${template.title} - ${user.name}`,
          userId: user.id,
          dueDate: Math.random() > 0.3 ? dueDate : undefined,
        });

        todoCount++;
      }
    }

    console.log(`✅ Created ${todoCount} todos`);

    console.log('');
    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('📝 Test Credentials:');
    console.log('   Admin: admin@example.com / Admin123!');
    console.log('   User1: user1@example.com / User1123!');
    console.log('   User2: user2@example.com / User2123!');
    console.log('   User3: user3@example.com / User3123!');
    console.log('   User4: user4@example.com / User4123!');
    console.log('   User5: user5@example.com / User5123!');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
