import { useSelector } from 'react-redux';
import { selectCurrentUser, selectCurrentRole } from '../app/features/auth/authSlice';
import { useGetMyBlogsQuery, useDeleteBlogMutation } from '../app/features/blogs/blogApiSlice';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye } from 'react-icons/fa';

const Dashboard = () => {
    const user = useSelector(selectCurrentUser);
    const role = useSelector(selectCurrentRole);
    const { data: blogs, isLoading, isError, error, refetch } = useGetMyBlogsQuery(undefined, {
        skip: role === 'user' // Skip fetching blogs if user is just a reader
    });
    const [deleteBlog] = useDeleteBlogMutation();

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this blog?')) {
            try {
                await deleteBlog(id).unwrap();
                refetch();
            } catch (err) {
                console.error("Failed to delete the blog", err);
            }
        }
    };

    if (role === 'user') {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Dashboard</h1>
                <div className="bg-white p-8 rounded-lg shadow-md max-w-2xl mx-auto">
                    <p className="text-xl text-gray-800 mb-4">Welcome, Reader!</p>
                    <p className="text-gray-600 mb-6">
                        As a reader, you can explore the amazing content on our platform, verify your information,
                        and engage with the community through comments.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                            Explore Blogs
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600">Welcome back, {user}!</p>
                </div>
                <Link
                    to="/create-blog"
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                    <FaPlus className="mr-2" /> Create New Post
                </Link>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Your Posts</h2>
                </div>

                {isLoading ? (
                    <div className="p-6 text-center text-gray-500">Loading your posts...</div>
                ) : isError ? (
                    <div className="p-6 text-center text-red-500">Error loading posts: {error?.data?.message || 'Unknown error'}</div>
                ) : blogs && blogs.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {blogs.map((blog) => (
                                    <tr key={blog._id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 truncate max-w-xs">{blog.title}</div>
                                            <div className="text-sm text-gray-500">{new Date(blog.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {blog.category}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${blog.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {blog.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {blog.views}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                                            <Link to={`/blogs/${blog._id}`} className="text-gray-600 hover:text-gray-900" title="View">
                                                <FaEye />
                                            </Link>
                                            <Link to={`/edit-blog/${blog._id}`} className="text-blue-600 hover:text-blue-900" title="Edit">
                                                <FaEdit />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(blog._id)}
                                                className="text-red-600 hover:text-red-900"
                                                title="Delete"
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-6 text-center text-gray-500">
                        You haven't scribed any thoughts yet. <Link to="/create-blog" className="text-blue-600 hover:underline">Start writing!</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
