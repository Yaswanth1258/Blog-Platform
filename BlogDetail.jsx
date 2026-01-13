import { useParams } from 'react-router-dom';
import { useGetBlogQuery, useAddCommentMutation } from '../app/features/blogs/blogApiSlice';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../app/features/auth/authSlice';
import { useState } from 'react';

const BlogDetail = () => {
    const { id } = useParams();
    const { data: blog, isLoading, isSuccess, isError, error } = useGetBlogQuery(id);
    const user = useSelector(selectCurrentUser);

    const [commentContent, setCommentContent] = useState('');
    const [addComment, { isLoading: isCommenting }] = useAddCommentMutation();

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        try {
            await addComment({ blogId: id, content: commentContent }).unwrap();
            setCommentContent('');
        } catch (err) {
            console.error('Failed to add comment', err);
        }
    }

    let content;

    if (isLoading) {
        content = <div>Loading...</div>;
    } else if (isSuccess) {
        content = (
            <article className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
                <header className="mb-8 border-b pb-4">
                    <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded mb-2 inline-block">{blog.category}</span>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">{blog.title}</h1>
                    <div className="flex items-center justify-between text-gray-600 text-sm">
                        <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-lg text-gray-600 font-bold">
                                {blog.author?.username?.charAt(0).toUpperCase()}
                            </div>
                            <span>By <span className="font-semibold text-gray-900">{blog.author?.username}</span></span>
                        </div>
                        <time>{new Date(blog.createdAt).toLocaleDateString()}</time>
                    </div>
                </header>

                {blog.coverImage && blog.coverImage !== 'no-photo.jpg' && (
                    <img src={blog.coverImage} alt={blog.title} className="w-full h-auto rounded-lg mb-8 shadow-sm object-cover max-h-96" />
                )}

                <div className="prose pro-xl max-w-none text-gray-800 leading-relaxed mb-12 custom-html" dangerouslySetInnerHTML={{ __html: blog.content.replace(/\n/g, '<br />') }}>
                    {/* Dangerously setting HTML for now, assuming simple content. Ideally use a sanitizer or markdown renderer */}
                </div>

                <div className="mt-12 pt-8 border-t">
                    <h3 className="text-2xl font-bold mb-6">Comments ({blog.comments ? blog.comments.length : 0})</h3>

                    {user ? (
                        <form onSubmit={handleCommentSubmit} className="mb-8">
                            <textarea
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                rows="3"
                                placeholder="Write a comment..."
                                value={commentContent}
                                onChange={(e) => setCommentContent(e.target.value)}
                                required
                            ></textarea>
                            <button
                                type="submit"
                                disabled={isCommenting}
                                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isCommenting ? 'Posting...' : 'Post Comment'}
                            </button>
                        </form>
                    ) : (
                        <p className="mb-8 text-gray-500 italic">Please login to comment.</p>
                    )}

                    <div className="space-y-6">
                        {blog.comments && blog.comments.map(comment => (
                            <div key={comment._id} className="flex space-x-4 p-4 bg-gray-50 rounded-lg">
                                <div className="flex-shrink-0">
                                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-base text-gray-600 font-bold">
                                        {comment.user?.username?.charAt(0).toUpperCase()}
                                    </div>
                                </div>
                                <div>
                                    <div className="flex items-baseline space-x-2">
                                        <h4 className="font-bold text-gray-900">{comment.user?.username}</h4>
                                        <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-gray-700 mt-1">{comment.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </article>
        );
    } else if (isError) {
        content = <div>{error.toString()}</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {content}
        </div>
    );
};

export default BlogDetail;
