import { useRef, useState, useEffect } from 'react';
import { faCheck, faTimes, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'; // Need to install if used, or replace with react-icons. Switching to react-icons as installed.
import { FaCheck, FaTimes, FaInfoCircle } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '../app/features/auth/authApiSlice';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../app/features/auth/authSlice';

const USER_REGEX = /^[A-z][A-z0-9-_]{3,23}$/;
const PWD_REGEX = /^(?=.*[a-z])(?=.*[0-9]).{6,24}$/;
const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

const Register = () => {
    const userRef = useRef();
    const errRef = useRef();
    const [user, setUser] = useState('');
    const [validName, setValidName] = useState(false);
    const [userFocus, setUserFocus] = useState(false);

    const [email, setEmail] = useState('');
    const [validEmail, setValidEmail] = useState(false);
    const [emailFocus, setEmailFocus] = useState(false);

    const [pwd, setPwd] = useState('');
    const [validPwd, setValidPwd] = useState(false);
    const [pwdFocus, setPwdFocus] = useState(false);

    const [matchPwd, setMatchPwd] = useState('');
    const [validMatch, setValidMatch] = useState(false);
    const [matchFocus, setMatchFocus] = useState(false);

    const [errMsg, setErrMsg] = useState('');
    const [success, setSuccess] = useState(false);

    const [role, setRole] = useState('user'); // Default to user, but allow switch

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [register, { isLoading }] = useRegisterMutation();

    useEffect(() => {
        userRef.current.focus();
    }, []);

    useEffect(() => {
        setValidName(USER_REGEX.test(user));
    }, [user]);

    useEffect(() => {
        setValidEmail(EMAIL_REGEX.test(email));
    }, [email]);

    useEffect(() => {
        setValidPwd(PWD_REGEX.test(pwd));
        setValidMatch(pwd === matchPwd);
    }, [pwd, matchPwd]);

    useEffect(() => {
        setErrMsg('');
    }, [user, pwd, matchPwd, email]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // if button enabled with JS hack
        const v1 = USER_REGEX.test(user);
        const v2 = PWD_REGEX.test(pwd);
        const v3 = EMAIL_REGEX.test(email);
        if (!v1 || !v2 || !v3) {
            setErrMsg("Invalid Entry");
            return;
        }

        try {
            const userData = await register({ username: user, email, password: pwd, role }).unwrap();
            dispatch(setCredentials({ ...userData, user: userData.username }));
            setSuccess(true);
            navigate('/dashboard');
        } catch (err) {
            if (!err?.originalStatus) {
                setErrMsg('No Server Response');
            } else if (err.originalStatus === 409) {
                setErrMsg('Username or Email Taken');
            } else {
                setErrMsg('Registration Failed')
            }
            errRef.current.focus();
        }
    }

    return (
        <section className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md my-10">
            <p ref={errRef} className={errMsg ? "bg-red-100 text-red-700 p-2 mb-4 rounded" : "hidden"} aria-live="assertive">{errMsg}</p>
            <h1 className="text-2xl font-bold mb-6 text-center">Register</h1>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Username */}
                <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 flex items-center">
                        Username:
                        <span className={validName ? "text-green-500 ml-2" : "hidden"}><FaCheck /></span>
                        <span className={validName || !user ? "hidden" : "text-red-500 ml-2"}><FaTimes /></span>
                    </label>
                    <input
                        type="text"
                        id="username"
                        ref={userRef}
                        autoComplete="off"
                        onChange={(e) => setUser(e.target.value)}
                        required
                        aria-invalid={validName ? "false" : "true"}
                        aria-describedby="uidnote"
                        onFocus={() => setUserFocus(true)}
                        onBlur={() => setUserFocus(false)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <p id="uidnote" className={userFocus && user && !validName ? "text-xs text-gray-500 mt-1" : "hidden"}>
                        <FaInfoCircle className="inline mr-1" />
                        4 to 24 characters.<br />
                        Must begin with a letter.<br />
                        Letters, numbers, underscores, hyphens allowed.
                    </p>
                </div>

                {/* Email */}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 flex items-center">
                        Email:
                        <span className={validEmail ? "text-green-500 ml-2" : "hidden"}><FaCheck /></span>
                        <span className={validEmail || !email ? "hidden" : "text-red-500 ml-2"}><FaTimes /></span>
                    </label>
                    <input
                        type="email"
                        id="email"
                        autoComplete="off"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        aria-invalid={validEmail ? "false" : "true"}
                        aria-describedby="emailnote"
                        onFocus={() => setEmailFocus(true)}
                        onBlur={() => setEmailFocus(false)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <p id="emailnote" className={emailFocus && email && !validEmail ? "text-xs text-gray-500 mt-1" : "hidden"}>
                        <FaInfoCircle className="inline mr-1" />
                        Must be a valid email address.
                    </p>
                </div>

                {/* Role Selection */}
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">Account Type:</label>
                    <select
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                        <option value="user">Reader (User)</option>
                        <option value="author">Author (Can Write Posts)</option>
                    </select>
                </div>

                {/* Password */}
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 flex items-center">
                        Password:
                        <span className={validPwd ? "text-green-500 ml-2" : "hidden"}><FaCheck /></span>
                        <span className={validPwd || !pwd ? "hidden" : "text-red-500 ml-2"}><FaTimes /></span>
                    </label>
                    <input
                        type="password"
                        id="password"
                        onChange={(e) => setPwd(e.target.value)}
                        required
                        aria-invalid={validPwd ? "false" : "true"}
                        aria-describedby="pwdnote"
                        onFocus={() => setPwdFocus(true)}
                        onBlur={() => setPwdFocus(false)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <p id="pwdnote" className={pwdFocus && !validPwd ? "text-xs text-gray-500 mt-1" : "hidden"}>
                        <FaInfoCircle className="inline mr-1" />
                        6 to 24 characters.<br />
                        Must include uppercase, lowercase letters, a number.
                    </p>
                </div>

                {/* Confirm Password */}
                <div>
                    <label htmlFor="confirm_pwd" className="block text-sm font-medium text-gray-700 flex items-center">
                        Confirm Password:
                        <span className={validMatch && matchPwd ? "text-green-500 ml-2" : "hidden"}><FaCheck /></span>
                        <span className={validMatch || !matchPwd ? "hidden" : "text-red-500 ml-2"}><FaTimes /></span>
                    </label>
                    <input
                        type="password"
                        id="confirm_pwd"
                        onChange={(e) => setMatchPwd(e.target.value)}
                        required
                        aria-invalid={validMatch ? "false" : "true"}
                        aria-describedby="confirmnote"
                        onFocus={() => setMatchFocus(true)}
                        onBlur={() => setMatchFocus(false)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                    <p id="confirmnote" className={matchFocus && !validMatch ? "text-xs text-gray-500 mt-1" : "hidden"}>
                        <FaInfoCircle className="inline mr-1" />
                        Must match the first password input field.
                    </p>
                </div>

                <button
                    disabled={!validName || !validPwd || !validMatch || !validEmail || isLoading ? true : false}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Sign Up
                </button>
            </form>
            <p className="mt-4 text-center">
                Already registered?<br />
                <span className="line">
                    <Link to="/login" className="text-blue-600 hover:underline">Sign In</Link>
                </span>
            </p>
        </section>
    );
}

export default Register
