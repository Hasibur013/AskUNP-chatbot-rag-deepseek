

// // FILE: frontend/src/components/ChatInterface.jsx

// import React, { useState, useEffect, useRef, useReducer } from 'react';
// import { MessageSquare, Send, Loader2 } from 'lucide-react';
// import MessageBubble from './MessageBubble.jsx';
// import LoadingSpinner from './LoadingSpinner.jsx';
// import API from '../api/backendApi.js';
// import { chatReducer, initialState } from '../store/stateManagement.js';
// import { v4 as uuidv4 } from 'uuid';

// export default function ChatInterface() {
//     const [state, dispatch] = useReducer(chatReducer, initialState);
//     const { chatHistory, isLoading, currentUserId } = state;
//     const [input, setInput] = useState('');
//     const chatEndRef = useRef(null);

//     useEffect(() => {
//         if (!localStorage.getItem('askunp_user_id')) {
//             dispatch({ type: 'SET_USER_ID', payload: uuidv4() });
//         }
//     }, [dispatch]);

//     useEffect(() => {
//         const fetchHistory = async () => {
//             if (currentUserId) {
//                 try {
//                     const response = await API.chat.history(currentUserId);
//                     dispatch({ type: 'SET_CHAT_HISTORY', payload: response.data });
//                 } catch (error) {
//                     console.error("Failed to fetch chat history:", error);
//                 }
//             }
//         };
//         fetchHistory();
//     }, [dispatch, currentUserId]);

//     const handleSendMessage = async (message) => {
//         if (message.trim() === '' || isLoading) return;

//         dispatch({ type: 'ADD_MESSAGE', payload: { role: 'user', message } });
//         dispatch({ type: 'SET_LOADING', payload: true });

//         try {
//             const response = await API.chat.query(currentUserId, message);
//             const { answer, references } = response.data;
//             dispatch({ type: 'ADD_MESSAGE', payload: { role: 'assistant', message: answer, references } });
//         } catch (error) {
//             console.error("Failed to send message:", error);
//             dispatch({ type: 'ADD_MESSAGE', payload: { role: 'assistant', message: 'Oops! Something went wrong. Please try again later.' } });
//         } finally {
//             dispatch({ type: 'SET_LOADING', payload: false });
//         }
//     };

//     const handleKeyDown = (e) => {
//         if (e.key === 'Enter' && !e.shiftKey) {
//             e.preventDefault();
//             handleSendMessage(input);
//             setInput('');
//         }
//     };

//     useEffect(() => {
//         chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//     }, [chatHistory]);

//     return (
//         <div className="flex flex-col h-full bg-gray-50">
//             <div className="flex-1 p-4 overflow-y-auto space-y-4">
//                 {chatHistory.length === 0 && (
//                     <div className="flex items-center justify-center h-full text-gray-400">
//                         <MessageSquare className="w-8 h-8 mr-2" />
//                         <span className="text-lg">Start a conversation</span>
//                     </div>
//                 )}
//                 {chatHistory.map((msg, index) => (
//                     <MessageBubble key={index} message={msg} />
//                 ))}
//                 {isLoading && <LoadingSpinner />}
//                 <div ref={chatEndRef} />
//             </div>
//             {/* <div className="p-4 bg-white border-t border-gray-200 flex items-center shadow-lg">
//                 <textarea
//                     className="flex-1 p-3 mr-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none max-h-24 transition-all duration-300"
//                     placeholder="Ask a question about your documents..."
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                     onKeyDown={handleKeyDown}
//                     rows={1}
//                 />
//                 <button
//                     onClick={(e) => {
//                         e.preventDefault();
//                         handleSendMessage(input);
//                         setInput('');
//                     }}
//                     className="p-3 bg-indigo-500 text-white rounded-full shadow-lg hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-transform duration-200 transform hover:scale-105 disabled:bg-indigo-300"
//                     disabled={isLoading || input.trim() === ''}
//                 >
//                     <Send className="w-5 h-5" />
//                 </button>
//             </div> */}
//             <form 
//                 onSubmit={(e) => {
//                     e.preventDefault();
//                     handleSendMessage(input);
//                     setInput('');
//                 }}
//                 className="p-4 bg-white border-t border-gray-200 flex items-center shadow-lg"
//             >
//                 <textarea
//                     className="flex-1 p-3 mr-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none max-h-24 transition-all duration-300"
//                     placeholder="Ask a question about your documents..."
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                     onKeyDown={handleKeyDown}
//                     rows={1}
//                 />
//                 <button
//                     type="submit"
//                     className="p-3 bg-indigo-500 text-white rounded-full shadow-lg hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-transform duration-200 transform hover:scale-105 disabled:bg-indigo-300"
//                     disabled={isLoading || input.trim() === ''}
//                 >
//                     <Send className="w-5 h-5" />
//                 </button>
//             </form>
//         </div>
//     );
// }


// FILE: frontend/src/components/ChatInterface.jsx

import React, { useState, useEffect, useRef, useReducer } from 'react';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import MessageBubble from './MessageBubble.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';
import API from '../api/backendApi.js';
import { chatReducer, initialState } from '../store/stateManagement.js';
import { v4 as uuidv4 } from 'uuid';

export default function ChatInterface() {
    const [state, dispatch] = useReducer(chatReducer, initialState);
    const { chatHistory, isLoading, currentUserId } = state;
    const [input, setInput] = useState('');
    const chatEndRef = useRef(null);

    useEffect(() => {
        if (!localStorage.getItem('askunp_user_id')) {
            dispatch({ type: 'SET_USER_ID', payload: uuidv4() });
        }
    }, [dispatch]);

    useEffect(() => {
        const fetchHistory = async () => {
            if (currentUserId) {
                try {
                    const response = await API.chat.history(currentUserId);
                    dispatch({ type: 'SET_CHAT_HISTORY', payload: response.data });
                } catch (error) {
                    console.error("Failed to fetch chat history:", error);
                }
            }
        };
        fetchHistory();
    }, [dispatch, currentUserId]);

    const handleSendMessage = async (message) => {
        if (message.trim() === '' || isLoading) return;

        dispatch({ type: 'ADD_MESSAGE', payload: { role: 'user', message } });
        dispatch({ type: 'SET_LOADING', payload: true });

        try {
            const response = await API.chat.query(currentUserId, message);
            const { answer, references } = response.data;
            dispatch({ type: 'ADD_MESSAGE', payload: { role: 'assistant', message: answer, references } });
        } catch (error) {
            // --- FIX: Log the full error response for better debugging ---
            console.error("Failed to send message:", error);
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error("Error response data:", error.response.data);
                console.error("Error response status:", error.response.status);
                console.error("Error response headers:", error.response.headers);
            } else if (error.request) {
                // The request was made but no response was received
                console.error("Error request:", error.request);
            } else {
                // Something else happened in setting up the request that triggered an Error
                console.error("Error message:", error.message);
            }
            dispatch({ type: 'ADD_MESSAGE', payload: { role: 'assistant', message: 'Oops! Something went wrong. Please try again later.' } });
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(input);
            setInput('');
        }
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    return (
        <div className="flex flex-col h-full bg-gray-50">
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {chatHistory.length === 0 && (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        <MessageSquare className="w-8 h-8 mr-2" />
                        <span className="text-lg">Start a conversation</span>
                    </div>
                )}
                {chatHistory.map((msg, index) => (
                    <MessageBubble key={index} message={msg} />
                ))}
                {isLoading && <LoadingSpinner />}
                <div ref={chatEndRef} />
            </div>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage(input);
                    setInput('');
                }}
                className="p-4 bg-white border-t border-gray-200 flex items-center shadow-lg"
            >
                <textarea
                    className="flex-1 p-3 mr-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none max-h-24 transition-all duration-300"
                    placeholder="Ask a question about your documents..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                />
                <button
                    type="submit"
                    className="p-3 bg-indigo-500 text-white rounded-full shadow-lg hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-transform duration-200 transform hover:scale-105 disabled:bg-indigo-300"
                    disabled={isLoading || input.trim() === ''}
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}