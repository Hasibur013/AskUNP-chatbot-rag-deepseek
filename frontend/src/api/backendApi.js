// frontend/src/api/backendApi.js

// import axios from 'axios';

// const backendApi = axios.create({
//     baseURL: 'http://localhost:8000/api',
// });

// const API = {
//     chat: {
//         query: (userId, message) => backendApi.post('/chat/query', { user_id: userId, message }),
//         history: (userId) => backendApi.get(`/chat/history/${userId}`),
//     },
//     admin: {
//         uploadPdf: (file) => {
//             const formData = new FormData();
//             formData.append('file', file);
//             return backendApi.post('/admin/upload_pdf', formData, {
//                 headers: { 'Content-Type': 'multipart/form-data' },
//             });
//         },
//         getProcessedPdfs: () => backendApi.get('/admin/processed_pdfs'),
//         getProcessingStatus: (filename) => backendApi.get(`/admin/processing_status/${filename}`),
//     },
// };

// export default API;




// frontend/src/api/backendApi.js
import axios from 'axios';

const backendApi = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add response interceptor to handle errors consistently
backendApi.interceptors.response.use(
    response => response,
    error => {
        if (error.response) {
            // The request was made and the server responded with a status code
            console.error('Backend Error:', error.response.data);
            return Promise.reject({
                message: error.response.data?.detail || 'An error occurred',
                status: error.response.status,
                data: error.response.data
            });
        } else if (error.request) {
            // The request was made but no response was received
            console.error('No response received:', error.request);
            return Promise.reject({
                message: 'No response from server',
                status: 0
            });
        } else {
            // Something happened in setting up the request
            console.error('Request setup error:', error.message);
            return Promise.reject({
                message: error.message,
                status: -1
            });
        }
    }
);

const API = {
    chat: {
        query: async (userId, message) => {
            try {
                const response = await backendApi.post('/chat/query', {
                    user_id: userId,
                    message: message  // Changed from 'message' to 'query' to match backend
                });
                return response;
            } catch (error) {
                console.error('Chat query error:', error);
                throw error;
            }
        },
        history: async (userId) => {
            try {
                const response = await backendApi.get(`/chat/history/${userId}`);
                return response;
            } catch (error) {
                console.error('History fetch error:', error);
                throw error;
            }
        },
    },
    admin: {
        uploadPdf: async (file) => {
            try {
                const formData = new FormData();
                formData.append('file', file);
                const response = await backendApi.post('/admin/upload_pdf', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                return response;
            } catch (error) {
                console.error('PDF upload error:', error);
                throw error;
            }
        },
        getProcessedPdfs: async () => {
            try {
                const response = await backendApi.get('/admin/processed_pdfs');
                return response;
            } catch (error) {
                console.error('PDF list error:', error);
                throw error;
            }
        },
        getProcessingStatus: async (filename) => {
            try {
                const response = await backendApi.get(`/admin/processing_status/${filename}`);
                return response;
            } catch (error) {
                console.error('Status check error:', error);
                throw error;
            }
        },
    },
};

export default API;