// 'use client';

// import { useState } from 'react';
// import axios from 'axios';
// import { useRouter } from 'next/navigation';
// import toast from 'react-hot-toast';

// const Login: React.FC = () => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [otp, setOtp] = useState('');
//   const [showOtp, setShowOtp] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const router = useRouter();

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
//         email,
//         password,
//       }, {
//         // Explicitly avoid sending Authorization header for login
//         headers: {
//           Authorization: undefined, // Ensure no token is sent
//         },
//       });
//       const { data } = response.data;

//       console.log('Login response:', response.data); // Debug full response

//       if (!data.isVerified) {
//         toast.error(data.message || 'Please verify your account with the OTP sent to your email');
//         setShowOtp(true);
//         setLoading(false);
//         return;
//       }

//       const token = data.accessToken;
//       console.log('Login token:', token); // Debug token
//       localStorage.setItem('token', token);
//       toast.success('Logged in successfully!');
//       router.push('/integrations?orgId=68c220255294a7faf37c168d');
//     } catch (error: any) {
//       console.error('Login error:', {
//         message: error.response?.data?.message || error.message,
//         status: error.response?.status,
//         data: error.response?.data,
//       });
//       toast.error(error.response?.data?.message || 'Login failed');
//       setLoading(false);
//     }
//   };

//   const handleVerifyOtp = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const response = await axios.post('http://localhost:5000/api/v1/auth/verify-otp', {
//         email,
//         otp: parseInt(otp),
//         isVerification: true,
//       }, {
//         headers: {
//           Authorization: undefined, // Ensure no token is sent
//         },
//       });
//       toast.success(response.data.message || 'Email verified successfully!');

//       // Retry login after OTP verification
//       const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
//         email,
//         password,
//       }, {
//         headers: {
//           Authorization: undefined, // Ensure no token is sent
//         },
//       });
//       const token = loginResponse.data.data.accessToken;
//       console.log('Post-OTP login token:', token); // Debug token
//       localStorage.setItem('token', token);
//       toast.success('Logged in successfully!');
//       router.push('/integrations?orgId=68c220255294a7faf37c168d');
//     } catch (error: any) {
//       console.error('OTP verification error:', {
//         message: error.response?.data?.message || error.message,
//         status: error.response?.status,
//         data: error.response?.data,
//       });
//       toast.error(error.response?.data?.message || 'OTP verification failed');
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
//       <h2 className="text-2xl font-bold mb-6 text-gray-800">
//         {showOtp ? 'Verify OTP' : 'Login'}
//       </h2>
//       <form onSubmit={showOtp ? handleVerifyOtp : handleLogin} className="space-y-4">
//         <div>
//           <label htmlFor="email" className="block text-sm font-medium text-gray-700">
//             Email
//           </label>
//           <input
//             id="email"
//             type="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//             required
//             disabled={showOtp}
//           />
//         </div>
//         {!showOtp && (
//           <div>
//             <label htmlFor="password" className="block text-sm font-medium text-gray-700">
//               Password
//             </label>
//             <input
//               id="password"
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//               required
//             />
//           </div>
//         )}
//         {showOtp && (
//           <div>
//             <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
//               OTP
//             </label>
//             <input
//               id="otp"
//               type="text"
//               value={otp}
//               onChange={(e) => setOtp(e.target.value)}
//               className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//               required
//             />
//           </div>
//         )}
//         <button
//           type="submit"
//           disabled={loading}
//           className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400"
//         >
//           {loading ? 'Processing...' : showOtp ? 'Verify OTP' : 'Login'}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default Login;



'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
        email,
        password,
      }, {
        // Explicitly avoid sending Authorization header for login
        headers: {
          Authorization: undefined, // Ensure no token is sent
        },
      });
      const { data } = response.data;

      console.log('Login response:', response.data); // Debug full response

      if (!data.isVerified) {
        toast.error(data.message || 'Please verify your account with the OTP sent to your email');
        setShowOtp(true);
        setLoading(false);
        return;
      }

      const token = data.accessToken;
      // Extract the user's organization ID from the response
      const orgId = data.user?.orgId || data.orgId || data.organizationId;
      
      console.log('Login token:', token); // Debug token
      console.log('Organization ID:', orgId); // Debug org ID
      
      localStorage.setItem('token', token);
      
      // Store orgId in localStorage for future use if needed
      if (orgId) {
        localStorage.setItem('orgId', orgId);
      }
      
      toast.success('Logged in successfully!');
      
      // Use dynamic orgId instead of hardcoded one
      if (orgId) {
        router.push(`/integrations?orgId=${orgId}`);
      } else {
        // Fallback: redirect to a profile/dashboard page to get orgId
        console.warn('No organization ID found in login response');
        toast.error('Organization ID not found. Please contact support.');
        router.push('/dashboard'); // or appropriate fallback route
      }
    } catch (error: any) {
      console.error('Login error:', {
        message: error.response?.data?.message || error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(error.response?.data?.message || 'Login failed');
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/v1/auth/verify-otp', {
        email,
        otp: parseInt(otp),
        isVerification: true,
      }, {
        headers: {
          Authorization: undefined, // Ensure no token is sent
        },
      });
      toast.success(response.data.message || 'Email verified successfully!');

      // Retry login after OTP verification
      const loginResponse = await axios.post('http://localhost:5000/api/v1/auth/login', {
        email,
        password,
      }, {
        headers: {
          Authorization: undefined, // Ensure no token is sent
        },
      });
      
      const loginData = loginResponse.data.data;
      const token = loginData.accessToken;
      // Extract the user's organization ID from the response
      const orgId = loginData.user?.orgId || loginData.orgId || loginData.organizationId;
      
      console.log('Post-OTP login token:', token); // Debug token
      console.log('Post-OTP Organization ID:', orgId); // Debug org ID
      
      localStorage.setItem('token', token);
      
      // Store orgId in localStorage for future use if needed
      if (orgId) {
        localStorage.setItem('orgId', orgId);
      }
      
      toast.success('Logged in successfully!');
      
      // Use dynamic orgId instead of hardcoded one
      if (orgId) {
        router.push(`/integrations?orgId=${orgId}`);
      } else {
        // Fallback: redirect to a profile/dashboard page to get orgId
        console.warn('No organization ID found in post-OTP login response');
        toast.error('Organization ID not found. Please contact support.');
        router.push('/dashboard'); // or appropriate fallback route
      }
    } catch (error: any) {
      console.error('OTP verification error:', {
        message: error.response?.data?.message || error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(error.response?.data?.message || 'OTP verification failed');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        {showOtp ? 'Verify OTP' : 'Login'}
      </h2>
      <form onSubmit={showOtp ? handleVerifyOtp : handleLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            disabled={showOtp}
          />
        </div>
        {!showOtp && (
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        )}
        {showOtp && (
          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
              OTP
            </label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400"
        >
          {loading ? 'Processing...' : showOtp ? 'Verify OTP' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default Login;