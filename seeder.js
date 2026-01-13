const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Blog = require('./models/Blog');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const importData = async () => {
    try {
        await User.deleteMany();
        await Blog.deleteMany();

        const adminUser = await User.create({
            username: 'Admin User',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin',
            bio: 'I am the super admin.'
        });

        const authorUser = await User.create({
            username: 'John Doe',
            email: 'john@example.com',
            password: 'password123',
            role: 'author',
            bio: 'I love writing about tech.'
        });

        const blog1 = await Blog.create({
            title: 'Welcome to the Future of Blogging',
            content: '<p>This is the first post on our new MERN platform. It supports <strong>rich HTML content</strong> and comments!</p>',
            category: 'Technology',
            author: authorUser._id,
            status: 'published',
            coverImage: 'https://images.unsplash.com/photo-1499750310159-5254f4cc65cc?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80'
        });

        const blog2 = await Blog.create({
            title: 'React 19 Features You Should Know',
            content: '<p>React 19 brings amazing concurrency features...</p>',
            category: 'Programming',
            author: authorUser._id,
            status: 'published',
            coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80'
        });

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
}

importData();
