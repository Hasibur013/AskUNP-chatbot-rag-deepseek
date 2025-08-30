// import React, { useState } from 'react';
// import { Routes, Route, useNavigate } from 'react-router-dom';
// import { MessageSquare, Upload, Menu } from 'lucide-react';
// import ChatInterface from './components/ChatInterface.jsx';
// import AdminPanel from './components/AdminPanel.jsx';
// import AdminLogin from './components/AdminLogin.jsx';
// import Logo from './components/Logo.jsx';

// export default function App({ state, dispatch }) {
//     const navigate = useNavigate();
//     const [isMenuOpen, setIsMenuOpen] = useState(false);
//     const [isAdmin, setIsAdmin] = useState(false);

//     const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

//     const handleNavigate = (path) => {
//         navigate(path);
//         setIsMenuOpen(false);
//     };

//     const handleLogout = () => {
//         setIsAdmin(false);
//         navigate('/');
//     };

//     return (
//         <div className="font-sans antialiased text-gray-800 bg-gray-100 min-h-screen">
//             <header className="bg-white shadow-lg py-4 px-6 md:px-12 flex items-center justify-between z-50 sticky top-0">
//                 <div className="flex items-center">
//                     <Logo />
//                     <h1 className="text-2xl font-bold text-gray-900"></h1>
//                 </div>

//                 <button
//                     onClick={toggleMenu}
//                     className="md:hidden text-gray-600 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 p-2 rounded-md transition-colors"
//                 >
//                     <Menu className="w-6 h-6" />
//                 </button>

//                 <nav className="hidden md:flex space-x-6">
//                     <button
//                         onClick={() => handleNavigate('/')}
//                         className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
//                     >
//                         <MessageSquare className="w-5 h-5 mr-1" />
//                         Chat
//                     </button>
//                     {isAdmin ? (
//                         <button
//                             onClick={() => handleNavigate('/admin')}
//                             className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
//                         >
//                             <Upload className="w-5 h-5 mr-1" />
//                             Admin
//                         </button>
//                     ) : (
//                         <button
//                             onClick={() => handleNavigate('/admin_login')}
//                             className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
//                         >
//                             <Upload className="w-5 h-5 mr-1" />
//                             Admin
//                         </button>
//                     )}
//                 </nav>
//             </header>

//             {isMenuOpen && (
//                 <div className="absolute top-16 left-0 right-0 bg-white shadow-md z-40 md:hidden">
//                     <nav className="flex flex-col p-4 space-y-2">
//                         <button
//                             onClick={() => handleNavigate('/')}
//                             className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
//                         >
//                             <MessageSquare className="w-5 h-5 mr-2" />
//                             Chat
//                         </button>
//                         {isAdmin ? (
//                             <button
//                                 onClick={() => handleNavigate('/admin')}
//                                 className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
//                             >
//                                 <Upload className="w-5 h-5 mr-2" />
//                                 Admin
//                             </button>
//                         ) : (
//                             <button
//                                 onClick={() => handleNavigate('/admin_login')}
//                                 className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
//                             >
//                                 <Upload className="w-5 h-5 mr-2" />
//                                 Admin
//                             </button>
//                         )}
//                     </nav>
//                 </div>
//             )}

//             <main className="container mx-auto px-4 py-8 max-w-5xl h-[calc(100vh-80px)]">
//                 <Routes>
//                     <Route path="/" element={<ChatInterface state={state} dispatch={dispatch} />} />
//                     <Route
//                         path="/admin"
//                         element={isAdmin ? <AdminPanel state={state} dispatch={dispatch} onLogout={handleLogout} /> : <AdminLogin onLogin={setIsAdmin} />}
//                     />
//                     <Route
//                         path="/admin_login"
//                         element={<AdminLogin onLogin={setIsAdmin} />}
//                     />
//                 </Routes>
//             </main>
//         </div>
//     );
// }



import React, { useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { MessageSquare, Upload, Menu } from 'lucide-react';
import ChatInterface from './components/ChatInterface.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import AdminLogin from './components/AdminLogin.jsx';
import Logo from './components/Logo.jsx';


export default function App({ state, dispatch }) {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const handleNavigate = (path) => {
        navigate(path);
        setIsMenuOpen(false);
    };

    const handleLogout = () => {
        setIsAdmin(false);
        navigate('/');
    };

    return (
        <div className="font-sans antialiased text-gray-800 bg-gray-100 min-h-screen">
            <header className="bg-white shadow-lg py-4 px-6 md:px-12 flex items-center justify-between z-50 sticky top-0">
                <div className="flex items-center">
                    <Logo />
                    {/* <h1 className="text-2xl font-bold text-gray-900">AskUNP</h1> */}
                </div>

                <button
                    onClick={toggleMenu}
                    className="md:hidden text-gray-600 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 p-2 rounded-md transition-colors"
                >
                    <Menu className="w-6 h-6" />
                </button>

                <nav className="hidden md:flex space-x-6">
                    <button
                        onClick={() => handleNavigate('/')}
                        className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
                    >
                        <MessageSquare className="w-5 h-5 mr-1" />
                        Chat
                    </button>
                    {isAdmin ? (
                        <button
                            onClick={() => handleNavigate('/admin')}
                            className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
                        >
                            <Upload className="w-5 h-5 mr-1" />
                            Admin
                        </button>
                    ) : (
                        <button
                            onClick={() => handleNavigate('/admin_login')}
                            className="text-gray-600 hover:text-indigo-600 font-semibold transition-colors flex items-center"
                        >
                            <Upload className="w-5 h-5 mr-1" />
                            Admin
                        </button>
                    )}
                </nav>
            </header>

            {isMenuOpen && (
                <div className="absolute top-16 left-0 right-0 bg-white shadow-md z-40 md:hidden">
                    <nav className="flex flex-col p-4 space-y-2">
                        <button
                            onClick={() => handleNavigate('/')}
                            className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
                        >
                            <MessageSquare className="w-5 h-5 mr-2" />
                            Chat
                        </button>
                        {isAdmin ? (
                            <button
                                onClick={() => handleNavigate('/admin')}
                                className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
                            >
                                <Upload className="w-5 h-5 mr-2" />
                                Admin
                            </button>
                        ) : (
                            <button
                                onClick={() => handleNavigate('/admin_login')}
                                className="text-gray-600 hover:text-indigo-600 font-semibold p-2 rounded-md text-left flex items-center"
                            >
                                <Upload className="w-5 h-5 mr-2" />
                                Admin
                            </button>
                        )}
                    </nav>
                </div>
            )}

            <main className="container mx-auto px-4 py-8 max-w-5xl h-[calc(100vh-80px)]">
                <Routes>
                    <Route path="/" element={<ChatInterface state={state} dispatch={dispatch} />} />
                    <Route
                        path="/admin"
                        element={isAdmin ? <AdminPanel state={state} dispatch={dispatch} onLogout={handleLogout} /> : <Navigate to="/admin_login" replace />}
                    />
                    <Route
                        path="/admin_login"
                        element={<AdminLogin onLogin={setIsAdmin} />}
                    />
                </Routes>
            </main>
            
        </div>
    );
}