import { useGetBlogsQuery } from '../app/features/blogs/blogApiSlice';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { format } from 'date-fns'; // You might need to install date-fns

const Home = () => {
    // Basic pagination logic placeholder
    const page = 1;
    const [keyword, setKeyword] = useState('');
    const [searchTerm, setSearchTerm] = useState(''); // trigger for query

    // Update query to accept keyword
    const {
        data,
        isLoading,
        isSuccess,
        isError,
        error
    } = useGetBlogsQuery({ page, keyword: searchTerm });

    const handleSearch = (e) => {
        e.preventDefault();
        setSearchTerm(keyword);
    }

    let content;

    if (isLoading) {
        content = <div className="text-center py-10">Loading blogs...</div>;
    } else if (isSuccess) {
        if (data.blogs.length === 0) {
            content = <div className="text-center py-10">No blogs found. Be the first to write one!</div>
        } else {
            content = (
                <div className="space-y-8">
                    {data.blogs.map(blog => (
                        <article key={blog.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                            <div className="flex justify-between items-center mb-4">
                                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">{blog.category}</span>
                                <span className="text-sm text-gray-500">{new Date(blog.createdAt).toLocaleDateString()}</span>
                            </div>
                            <h2 className="text-2xl font-bold mb-2">
                                <Link to={`/blogs/${blog._id}`} className="text-gray-900 hover:text-blue-600">
                                    {blog.title}
                                </Link>
                            </h2>
                            <p className="text-gray-700 mb-4 line-clamp-3">{blog.content.substring(0, 200)}...</p>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs text-gray-600 font-bold">
                                        {blog.author?.username?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm font-medium text-gray-900">{blog.author?.username}</span>
                                </div>
                                <Link to={`/blogs/${blog._id}`} className="text-blue-600 hover:underline">Read more &rarr;</Link>
                            </div>
                        </article>
                    ))}
                </div>
            );
        }
    } else if (isError) {
        content = <div className="text-red-500 text-center py-10">{error.toString()}</div>;
    }

    return (
        <section className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-center my-8 text-gray-800">Latest Posts</h1>

            <div className="max-w-xl mx-auto mb-10">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Search topics..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 shadow-sm"
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium shadow-md transition"
                    >
                        Search
                    </button>
                </form>
            </div>

            {content}
        </section>
    )
}

export default Home;
